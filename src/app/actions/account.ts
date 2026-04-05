"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { requireUser } from "@/lib/auth";
import { profileSchema, addressSchema } from "@/lib/validation";
import { sendEmail, buildOrderCancelledEmail } from "@/lib/email";
import { formatCurrency } from "@/lib/utils";

export async function updateProfileAction(formData: FormData) {
  const user = await requireUser();

  const parsed = profileSchema.safeParse({
    name: formData.get("name") ?? "",
    phone: formData.get("phone") ?? "",
  });

  if (!parsed.success) {
    return { ok: false, message: parsed.error.issues[0].message };
  }

  const { name, phone } = parsed.data;

  await prisma.user.update({
    where: { id: user.id },
    data: { name, phone: phone || null },
  });

  revalidatePath("/account");
  return { ok: true, message: "Cập nhật thông tin thành công!" };
}

export async function addAddressAction(formData: FormData) {
  const user = await requireUser();

  const parsed = addressSchema.safeParse({
    firstName: formData.get("firstName") ?? "",
    lastName: formData.get("lastName") ?? "",
    phone: formData.get("phone") ?? "",
    addressLine1: formData.get("addressLine1") ?? "",
    addressLine2: formData.get("addressLine2") ?? "",
    city: formData.get("city") ?? "",
    state: formData.get("state") ?? "",
    postalCode: formData.get("postalCode") ?? "",
    label: formData.get("label") ?? "",
  });

  if (!parsed.success) {
    return { ok: false, message: parsed.error.issues[0].message };
  }

  const addr = parsed.data;
  const isDefault = !(await prisma.address.findFirst({ where: { userId: user.id } }));

  await prisma.address.create({
    data: {
      userId: user.id,
      firstName: addr.firstName,
      lastName: addr.lastName || null,
      phone: addr.phone || null,
      addressLine1: addr.addressLine1,
      addressLine2: addr.addressLine2 || null,
      city: addr.city,
      state: addr.state || null,
      postalCode: addr.postalCode || null,
      countryCode: "VN",
      isDefault,
      label: addr.label || "Địa chỉ mới",
      type: "shipping",
    },
  });

  revalidatePath("/account");
  return { ok: true, message: "Địa chỉ đã được lưu!" };
}

export type AccountActionResult =
  | { ok: true; message?: string }
  | { ok: false; message: string };

export async function deleteAddressAction(addressId: bigint): Promise<AccountActionResult> {
  const user = await requireUser();
  try {
    await prisma.address.deleteMany({ where: { id: addressId, userId: user.id } });
  } catch {
    return { ok: false, message: "Không thể xóa địa chỉ." };
  }
  revalidatePath("/account");
  return { ok: true, message: "Địa chỉ đã được xóa." };
}

export async function setDefaultAddressAction(addressId: bigint): Promise<AccountActionResult> {
  const user = await requireUser();
  try {
    await prisma.$transaction([
      prisma.address.updateMany({
        where: { userId: user.id },
        data: { isDefault: false },
      }),
      prisma.address.update({
        where: { id: addressId, userId: user.id },
        data: { isDefault: true },
      }),
    ]);
  } catch {
    return { ok: false, message: "Không thể cập nhật địa chỉ mặc định." };
  }
  revalidatePath("/account");
  return { ok: true, message: "Địa chỉ mặc định đã được cập nhật." };
}

export async function cancelOrderAction(
  _prevState: unknown,
  formData: FormData,
): Promise<AccountActionResult> {
  const user = await requireUser();
  const orderIdRaw = String(formData.get("orderId") ?? "");

  if (!orderIdRaw) return { ok: false, message: "ID đơn hàng không hợp lệ." };

  const orderId = BigInt(orderIdRaw);

  // Returns: "OK" | "NOT_FOUND" | "STATUS_CONFLICT" | Error string
  // Also returns order data needed for email
  const result = await prisma.$transaction(async (tx) => {
    const order = await tx.order.findFirst({
      where: { id: orderId, userId: user.id },
      select: { id: true, orderNumber: true, status: true, paymentMethod: true, paymentMethodLabel: true, grandTotal: true, customerEmail: true, shippingAddress: true },
    });

    if (!order) return { type: "NOT_FOUND" };
    if (order.status.toLowerCase() !== "pending") return { type: "STATUS_CONFLICT" };

    const orderItems = await tx.orderItem.findMany({
      where: { orderId: order.id },
      select: { productVariantId: true, quantity: true },
    });

    for (const item of orderItems) {
      if (!item.productVariantId) continue;
      await tx.$executeRaw`
        UPDATE product_variants
        SET stock_quantity = stock_quantity + ${item.quantity}
        WHERE id = ${item.productVariantId}
          AND stock_quantity IS NOT NULL
      `;
    }

    await tx.order.update({
      where: { id: order.id },
      data: {
        status: "cancelled",
        fulfillmentStatus: "cancelled",
      },
    });

    return { type: "OK", order };
  });

  if (result.type !== "OK" || !result.order) {
    if (result.type === "NOT_FOUND") return { ok: false, message: "Không tìm thấy đơn hàng." };
    if (result.type === "STATUS_CONFLICT") return { ok: false, message: "Chỉ đơn hàng ở trạng thái 'Chờ xử lý' mới có thể hủy." };
    return { ok: false, message: "Lỗi không xác định." };
  }

  const cancelledOrder = result.order;
  revalidatePath("/account");
  revalidatePath("/account/orders/[id]", "page");

  // Send cancellation email (fire-and-forget)
  if (cancelledOrder.customerEmail) {
    const addr = cancelledOrder.shippingAddress as Record<string, string> | null;
    const customerName = addr ? [addr.firstName, addr.lastName].filter(Boolean).join(" ") : cancelledOrder.customerEmail;
    sendEmail({
      to: cancelledOrder.customerEmail,
      subject: `Nike Store — Đơn hàng #${cancelledOrder.orderNumber} đã bị hủy`,
      ...buildOrderCancelledEmail({
        orderNumber: cancelledOrder.orderNumber,
        name: customerName,
        email: cancelledOrder.customerEmail,
        status: "cancelled",
        paymentMethodLabel: cancelledOrder.paymentMethodLabel ?? cancelledOrder.paymentMethod ?? "",
        subTotal: "",
        discountTotal: "",
        shippingTotal: "",
        grandTotal: formatCurrency(cancelledOrder.grandTotal),
        address: addr ? [addr.addressLine1, addr.addressLine2, addr.city, addr.state].filter(Boolean).join(", ") : "",
        items: [],
        accountUrl: `${process.env.NEXT_PUBLIC_BASE_URL ?? "http://localhost:3000"}/account/orders/${cancelledOrder.id}`,
      }),
    }).catch((err) => console.error("[cancelOrderAction] Email error:", err));
  }

  return { ok: true, message: "Đơn hàng đã được hủy." };
}
