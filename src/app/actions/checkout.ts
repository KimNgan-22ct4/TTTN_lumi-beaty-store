"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";
import { getCartData } from "@/lib/store";
import { checkCartStock } from "@/lib/commerce";
import { getBaseUrl } from "@/lib/env";
import { contactInfoSchema } from "@/lib/validation";
import { sendEmail, buildOrderConfirmationEmail } from "@/lib/email";
import { formatCurrency } from "@/lib/utils";

export type PlaceOrderResult =
  | { ok: true; orderId: bigint; orderNumber: string }
  | { ok: false; message: string };

export async function placeOrderAction(
  _prevState: unknown,
  formData: FormData,
): Promise<PlaceOrderResult> {
  const user = await getCurrentUser();
  if (!user) return { ok: false, message: "Vui lÃ²ng Ä‘Äƒng nháº­p Ä‘á»ƒ Ä‘áº·t hÃ ng." };

  const cart = await getCartData();
  if (!cart || cart.items.length === 0) {
    return { ok: false, message: "Giá» hÃ ng trá»‘ng." };
  }

  const parsed = contactInfoSchema.safeParse({
    firstName: formData.get("firstName") ?? "",
    lastName: formData.get("lastName") ?? "",
    phone: formData.get("phone") ?? "",
    email: formData.get("email") ?? "",
    addressLine1: formData.get("addressLine1") ?? "",
    addressLine2: formData.get("addressLine2") ?? "",
    city: formData.get("city") ?? "",
    state: formData.get("state") ?? "",
    customerNote: formData.get("customerNote") ?? "",
  });

  if (!parsed.success) {
    const firstError = parsed.error.issues[0];
    return { ok: false, message: firstError.message };
  }

  const info = parsed.data;
  const paymentMethod = String(formData.get("paymentMethod") ?? "cod");

  const isVnpay = paymentMethod === "vnpay";
  const isBank = paymentMethod === "bank";
  const isCod = paymentMethod === "cod";

  const SHIPPING_THRESHOLD = 500_000;
  const FREE_SHIPPING = cart.subTotal >= SHIPPING_THRESHOLD;
  const shippingTotal = isBank || isVnpay ? 0n : (FREE_SHIPPING ? 0n : 50_000n);
  const grandTotal = cart.subTotal - cart.discountTotal + shippingTotal;

  const paymentStatus = isCod ? "pending" : "paid";
  const paymentMethodLabel =
    isVnpay
      ? "VNPay â€” Thanh toÃ¡n trá»±c tuyáº¿n"
      : isBank
      ? "Chuyá»ƒn khoáº£n ngÃ¢n hÃ ng"
      : "Thanh toÃ¡n khi nháº­n hÃ ng (COD)";
  const shippingMethodLabel = isBank || isVnpay ? "Miá»…n phÃ­ váº­n chuyá»ƒn" : FREE_SHIPPING ? "Miá»…n phÃ­ váº­n chuyá»ƒn" : "Giao hÃ ng tiÃªu chuáº©n";

  // Final stock check before order â€” catch any items that became unavailable since the last cart update
  const stockCheck = await checkCartStock(cart.id);
  if (!stockCheck.ok) return { ok: false, message: stockCheck.message };

  const shippingAddress = {
    firstName: info.firstName,
    lastName: info.lastName,
    phone: info.phone,
    email: info.email,
    addressLine1: info.addressLine1,
    addressLine2: info.addressLine2,
    city: info.city,
    state: info.state || undefined,
    countryCode: "VN",
  };

  // â”€â”€ Atomic order-number generation â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
  // Uses prisma.$transaction(async tx => {...}) so that all DB operations â€”
  // including the raw SQL atomic counter increment â€” run in a single PostgreSQL
  // transaction with row-level locking. This eliminates the race
  // condition where two concurrent requests could get the same sequence number.
  const today = new Date();
  const datePrefix = today.getFullYear() * 10000 + (today.getMonth() + 1) * 100 + today.getDate();
  const counterKey = `seq_${datePrefix}`;

  const order = await prisma.$transaction(async (tx) => {
    // Atomically increment the daily counter row. PostgreSQL locks the row for
    // the duration of this transaction, so no two concurrent calls can get the
    // same value. If the row doesn't exist yet, INSERT creates it starting at 1.
    await tx.$executeRaw`
      INSERT INTO settings ("group", key, value, is_public)
      VALUES (${"order_sequence"}, ${counterKey}, ${"1"}, false)
      ON CONFLICT ("group", key)
      DO UPDATE SET value = (CAST(settings.value AS BIGINT) + 1)::TEXT
    `;

    // Read the current value inside the transaction â€” PostgreSQL isolation ensures
    // we get our own incremented value, not one from a concurrent request.
    const counterRow = await tx.setting.findUnique({
      where: { groupName_key: { groupName: "order_sequence", key: counterKey } },
      select: { value: true },
    });
    const nextSeq = counterRow?.value ? parseInt(counterRow.value, 10) : 1;
    const orderNumber = `LB${datePrefix}-${String(nextSeq).padStart(6, "0")}`;

    const newOrder = await tx.order.create({
      data: {
        userId: user.id,
        orderNumber,
        publicToken: crypto.randomUUID(),
        status: isVnpay ? "awaiting_payment" : "pending",
        paymentStatus,
        fulfillmentStatus: "unfulfilled",
        customerEmail: info.email,
        customerPhone: info.phone,
        customerNote: info.customerNote || null,
        paymentMethod,
        paymentMethodLabel,
        shippingMethod: "standard",
        shippingMethodLabel,
        itemCount: cart.items.reduce((s, i) => s + i.quantity, 0),
        subTotal: cart.subTotal,
        discountTotal: cart.discountTotal,
        taxTotal: 0n,
        shippingTotal,
        grandTotal,
        couponCode: cart.couponCode ?? null,
        billingAddress: shippingAddress,
        shippingAddress,
        placedAt: new Date(),
        items: {
          create: cart.items.map((item) => ({
            productId: item.productId,
            productVariantId: item.productVariantId,
            productName: item.productName,
            variantName: item.variantName ?? null,
            sku: item.sku ?? null,
            quantity: item.quantity,
            unitPrice: item.unitPrice,
            lineTotal: item.lineTotal,
          })),
        },
      },
    });

    // â”€â”€ Inventory: decrement stock â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
    // For COD/bank: stock is decremented immediately on order creation.
    // For VNPay: stock is NOT decremented here â€” only after successful payment callback.
    if (!isVnpay) {
      for (const item of cart.items) {
        if (!item.productVariantId) continue;
        await tx.$executeRaw`
          UPDATE product_variants
          SET stock_quantity = GREATEST(stock_quantity - ${item.quantity}, 0)
          WHERE id = ${item.productVariantId}
            AND stock_quantity IS NOT NULL
        `;
      }
    }

    // ── Record coupon usage ──────────────────────────────────────────────────
    if (cart.couponCode) {
      const usedCoupon = await tx.coupon.findUnique({
        where: { code: cart.couponCode },
        select: { id: true },
      });
      if (usedCoupon) {
        await tx.couponUsage.create({
          data: {
            couponId: usedCoupon.id,
            userId: user.id,
            orderId: newOrder.id,
          },
        });
      }
    }

    // Clear the cart
    await tx.cartItem.deleteMany({ where: { cartId: cart.id } });
    await tx.cart.update({
      where: { id: cart.id },
      data: {
        status: "converted",
        subTotal: 0n,
        discountTotal: 0n,
        grandTotal: 0n,
        couponCode: null,
        convertedAt: new Date(),
      },
    });

    return newOrder;
  });

  revalidatePath("/cart");
  revalidatePath("/account");

  // Send order confirmation email (non-blocking â€” fire-and-forget)
  const baseUrl = getBaseUrl();
  const orderWithItems = await prisma.order.findUnique({
    where: { id: order.id },
    include: { items: true },
  });
  if (orderWithItems && orderWithItems.customerEmail) {
    const items = orderWithItems.items.map((item) => ({
      name: item.productName,
      variant: item.variantName ?? undefined,
      qty: item.quantity,
      price: formatCurrency(item.lineTotal),
    }));
    const addr = orderWithItems.shippingAddress as Record<string, string> | null;
    const shippingAddress = addr
      ? [addr.addressLine1, addr.addressLine2, addr.city, addr.state].filter(Boolean).join(", ")
      : "";
    const customerName = addr ? [addr.firstName, addr.lastName].filter(Boolean).join(" ") : orderWithItems.customerEmail;
    sendEmail({
      to: orderWithItems.customerEmail,
      subject: `Lumi Beauty â€” ÄÆ¡n hÃ ng #${order.orderNumber} Ä‘Ã£ Ä‘Æ°á»£c tiáº¿p nháº­n`,
      ...buildOrderConfirmationEmail({
        orderNumber: orderWithItems.orderNumber,
        name: customerName,
        email: orderWithItems.customerEmail,
        status: orderWithItems.status,
        paymentMethodLabel: orderWithItems.paymentMethodLabel ?? orderWithItems.paymentMethod ?? "",
        subTotal: formatCurrency(orderWithItems.subTotal),
        discountTotal: formatCurrency(orderWithItems.discountTotal),
        shippingTotal: formatCurrency(orderWithItems.shippingTotal),
        grandTotal: formatCurrency(orderWithItems.grandTotal),
        address: shippingAddress,
        items,
        accountUrl: `${baseUrl}/account/orders/${order.id}`,
      }),
    }).catch((err) => console.error("[placeOrderAction] Failed to send confirmation email:", err));
  }

  return {
    ok: true,
    orderId: order.id,
    orderNumber: order.orderNumber,
  };
}

