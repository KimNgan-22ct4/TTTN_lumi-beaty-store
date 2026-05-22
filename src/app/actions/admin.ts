"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/auth";
import { getBaseUrl } from "@/lib/env";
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

  if (!orderIdRaw) return { ok: false, message: "ID Ä‘Æ¡n hÃ ng khÃ´ng há»£p lá»‡." };

  const orderId = BigInt(orderIdRaw);

  const order = await prisma.order.findUnique({
    where: { id: orderId },
    select: {
      id: true, orderNumber: true, status: true,
      customerEmail: true, paymentMethodLabel: true, grandTotal: true,
      shippingAddress: true,
    },
  });

  if (!order) return { ok: false, message: "KhÃ´ng tÃ¬m tháº¥y Ä‘Æ¡n hÃ ng." };

  const oldStatus = order.status;

  // Validate at least one field is being updated
  if (!status && !paymentStatus && !fulfillmentStatus) {
    return { ok: false, message: "KhÃ´ng cÃ³ trÆ°á»ng nÃ o Ä‘Æ°á»£c cáº­p nháº­t." };
  }

  const updateData: {
    status?: string;
    paymentStatus?: string;
    fulfillmentStatus?: string;
  } = {};

  if (status && !VALID_ORDER_STATUSES.has(status)) {
    return { ok: false, message: `Tráº¡ng thÃ¡i khÃ´ng há»£p lá»‡: "${status}".` };
  }
  if (paymentStatus && !VALID_PAYMENT_STATUSES.has(paymentStatus)) {
    return { ok: false, message: `Tráº¡ng thÃ¡i thanh toÃ¡n khÃ´ng há»£p lá»‡: "${paymentStatus}".` };
  }
  if (fulfillmentStatus && !VALID_FULFILLMENT_STATUSES.has(fulfillmentStatus)) {
    return { ok: false, message: `Tráº¡ng thÃ¡i giao hÃ ng khÃ´ng há»£p lá»‡: "${fulfillmentStatus}".` };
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
    return { ok: false, message: "KhÃ´ng thá»ƒ cáº­p nháº­t Ä‘Æ¡n hÃ ng. Vui lÃ²ng thá»­ láº¡i." };
  }

  revalidatePath("/admin/orders");

  // Send status update email (fire-and-forget)
  if (order.customerEmail) {
    const addr = order.shippingAddress as Record<string, string> | null;
    const customerName = addr ? [addr.firstName, addr.lastName].filter(Boolean).join(" ") : order.customerEmail;
    sendEmail({
      to: order.customerEmail,
      subject: `Lumi Beauty â€” Cáº­p nháº­t Ä‘Æ¡n hÃ ng #${order.orderNumber}`,
      ...buildOrderStatusUpdateEmail({
        orderNumber: order.orderNumber,
        name: customerName,
        email: order.customerEmail,
        oldStatus,
        newStatus: status ?? oldStatus,
        paymentMethodLabel: order.paymentMethodLabel ?? "",
        grandTotal: formatCurrency(order.grandTotal),
        accountUrl: `${getBaseUrl()}/account/orders/${order.id}`,
      }),
    }).catch((err) => console.error("[updateOrderStatusAction] Email error:", err));
  }

  return { ok: true, message: `ÄÆ¡n hÃ ng ${order.orderNumber} Ä‘Ã£ Ä‘Æ°á»£c cáº­p nháº­t.` };
}

