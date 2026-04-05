"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/auth";
import { sendEmail, buildOrderStatusUpdateEmail } from "@/lib/email";
import { formatCurrency } from "@/lib/utils";

export type AdminActionResult =
  | { ok: true; message?: string }
  | { ok: false; message: string };

/** Valid enum-like values for order statuses */
const VALID_ORDER_STATUSES = new Set([
  "pending", "processing", "shipped", "delivered", "cancelled",
]);

const VALID_PAYMENT_STATUSES = new Set([
  "pending", "paid", "failed", "refunded",
]);

const VALID_FULFILLMENT_STATUSES = new Set([
  "unfulfilled", "partially_shipped", "shipped", "delivered", "cancelled",
]);

export async function updateOrderStatusAction(
  _prevState: unknown,
  formData: FormData,
): Promise<AdminActionResult> {
  await requireAdmin();

  const orderIdRaw = String(formData.get("orderId") ?? "");
  const status = String(formData.get("status") ?? "").trim().toLowerCase();
  const paymentStatus = String(formData.get("paymentStatus") ?? "").trim().toLowerCase();
  const fulfillmentStatus = String(formData.get("fulfillmentStatus") ?? "").trim().toLowerCase();

  if (!orderIdRaw) return { ok: false, message: "ID đơn hàng không hợp lệ." };

  const orderId = BigInt(orderIdRaw);

  const order = await prisma.order.findUnique({
    where: { id: orderId },
    select: {
      id: true, orderNumber: true, status: true,
      customerEmail: true, paymentMethodLabel: true, grandTotal: true,
      shippingAddress: true,
    },
  });

  if (!order) return { ok: false, message: "Không tìm thấy đơn hàng." };

  const oldStatus = order.status;

  // Validate at least one field is being updated
  if (!status && !paymentStatus && !fulfillmentStatus) {
    return { ok: false, message: "Không có trường nào được cập nhật." };
  }

  const updateData: {
    status?: string;
    paymentStatus?: string;
    fulfillmentStatus?: string;
  } = {};

  if (status && !VALID_ORDER_STATUSES.has(status)) {
    return { ok: false, message: `Trạng thái không hợp lệ: "${status}".` };
  }
  if (paymentStatus && !VALID_PAYMENT_STATUSES.has(paymentStatus)) {
    return { ok: false, message: `Trạng thái thanh toán không hợp lệ: "${paymentStatus}".` };
  }
  if (fulfillmentStatus && !VALID_FULFILLMENT_STATUSES.has(fulfillmentStatus)) {
    return { ok: false, message: `Trạng thái giao hàng không hợp lệ: "${fulfillmentStatus}".` };
  }

  if (status) updateData.status = status;
  if (paymentStatus) updateData.paymentStatus = paymentStatus;
  if (fulfillmentStatus) updateData.fulfillmentStatus = fulfillmentStatus;

  try {
    await prisma.order.update({
      where: { id: orderId },
      data: updateData,
    });
  } catch {
    return { ok: false, message: "Không thể cập nhật đơn hàng. Vui lòng thử lại." };
  }

  revalidatePath("/admin/orders");

  // Send status update email (fire-and-forget)
  if (order.customerEmail) {
    const addr = order.shippingAddress as Record<string, string> | null;
    const customerName = addr ? [addr.firstName, addr.lastName].filter(Boolean).join(" ") : order.customerEmail;
    sendEmail({
      to: order.customerEmail,
      subject: `Nike Store — Cập nhật đơn hàng #${order.orderNumber}`,
      ...buildOrderStatusUpdateEmail({
        orderNumber: order.orderNumber,
        name: customerName,
        email: order.customerEmail,
        oldStatus,
        newStatus: status ?? oldStatus,
        paymentMethodLabel: order.paymentMethodLabel ?? "",
        grandTotal: formatCurrency(order.grandTotal),
        accountUrl: `${process.env.NEXT_PUBLIC_BASE_URL ?? "http://localhost:3000"}/account/orders/${order.id}`,
      }),
    }).catch((err) => console.error("[updateOrderStatusAction] Email error:", err));
  }

  return { ok: true, message: `Đơn hàng ${order.orderNumber} đã được cập nhật.` };
}
