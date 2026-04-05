import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";

/**
 * POST /api/payment/vnpay/create
 *
 * Creates a VNPay payment URL for an existing pending order.
 * Called client-side after the order is confirmed with paymentMethod="vnpay".
 *
 * Env vars required:
 *   VNPAY_URL        — payment gateway URL (sandbox: https://sandbox.vnpayment.vn/apis/vnpay/e2ee/)
 *   VNPAY_TMN_CODE   — merchant terminal code
 *   VNPAY_HASH_SECRET — HMAC-SHA512 secret key
 *   NEXT_PUBLIC_BASE_URL — used for return/callback URLs
 */
export async function POST(req: NextRequest) {
  // 1. Auth — only the order owner or admin can initiate payment
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  // 2. Parse request body
  let orderId: bigint;
  try {
    const body = await req.json();
    orderId = BigInt(body.orderId);
  } catch {
    return NextResponse.json({ error: "Invalid request body" }, { status: 400 });
  }

  // 3. Fetch and validate the order
  const order = await prisma.order.findUnique({
    where: { id: orderId },
    select: {
      id: true,
      userId: true,
      grandTotal: true,
      publicToken: true,
      status: true,
      paymentStatus: true,
    },
  });

  if (!order) {
    return NextResponse.json({ error: "Order not found" }, { status: 404 });
  }

  // Only allow payment initiation for the order owner
  if (order.userId !== user.id && user.role !== "admin") {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  // Only initiate payment for pending/awaiting_payment orders
  if (order.status !== "pending" && order.status !== "awaiting_payment") {
    return NextResponse.json(
      { error: `Cannot initiate payment for order in status: ${order.status}` },
      { status: 422 },
    );
  }

  // Prevent double-payment if already paid
  if (order.paymentStatus === "paid") {
    return NextResponse.json(
      { error: "This order has already been paid" },
      { status: 422 },
    );
  }

  // 4. Build VNPay parameters
  const baseUrl = process.env.NEXT_PUBLIC_BASE_URL ?? "http://localhost:3000";
  const vnpUrl = process.env.VNPAY_URL;
  const tmnCode = process.env.VNPAY_TMN_CODE;
  const hashSecret = process.env.VNPAY_HASH_SECRET;

  if (!vnpUrl || !tmnCode || !hashSecret) {
    console.error("[vnpay/create] Missing VNPay env vars");
    return NextResponse.json(
      { error: "Payment gateway not configured" },
      { status: 503 },
    );
  }

  const orderNumber = `${order.id}`;
  const amount = Number(order.grandTotal); // VNPay expects amount in VND (no decimals)
  const locale = "vn";
  const currCode = "VND";

  // VNPay return URLs
  const returnUrl = `${baseUrl}/checkout`;
  const callbackUrl = `${baseUrl}/api/payment/vnpay/callback`;

  // Build the sorted query string (VNPay requires alphabetical parameter ordering)
  const date = new Date();
  const createDate =
    date.getFullYear().toString() +
    String(date.getMonth() + 1).padStart(2, "0") +
    String(date.getDate()).padStart(2, "0") +
    String(date.getHours()).padStart(2, "0") +
    String(date.getMinutes()).padStart(2, "0") +
    String(date.getSeconds()).padStart(2, "0");

  const txnRef = `${Date.now()}`;

  const params: Record<string, string> = {
    vnp_Version: "2.1.0",
    vnp_Command: "pay",
    vnp_TmnCode: tmnCode,
    vnp_Locale: locale,
    vnp_CurrCode: currCode,
    vnp_TxnRef: txnRef,
    vnp_OrderInfo: `Thanh toan don hang ${orderNumber}`,
    vnp_Amount: String(amount),
    vnp_ReturnUrl: returnUrl,
    vnp_IpAddr: req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ?? "127.0.0.1",
    vnp_CreateDate: createDate,
    vnp_ExpireDate: "",
    vnp_CallbackUrl: callbackUrl,
  };

  // Remove empty values
  Object.keys(params).forEach((k) => {
    if (params[k] === "") delete params[k];
  });

  // Sort alphabetically
  const sortedKeys = Object.keys(params).sort();
  const signData = sortedKeys
    .map((k) => `${k}=${params[k]}`)
    .join("&");

  // HMAC-SHA512
  const crypto = await import("crypto");
  const hmac = crypto.createHmac("sha512", hashSecret);
  hmac.update(Buffer.from(signData, "utf-8"));
  const secureHash = hmac.digest("hex").toUpperCase();

  const paymentUrl = new URL(vnpUrl);
  sortedKeys.forEach((k) => {
    paymentUrl.searchParams.set(k, params[k]!);
  });
  paymentUrl.searchParams.set("vnp_SecureHash", secureHash);

  // Store txnRef → orderId mapping so callback can resolve the order
  // Short-lived cache via a dedicated DB table (idempotent key)
  try {
    await prisma.orderMeta.upsert({
      where: {
        orderId_key: { orderId: order.id, key: "vnp_txn_ref" },
      },
      create: {
        orderId: order.id,
        key: "vnp_txn_ref",
        value: txnRef,
      },
      update: {
        value: txnRef,
      },
    });
    // Also store the amount hash to verify in callback
    await prisma.orderMeta.upsert({
      where: {
        orderId_key: { orderId: order.id, key: "vnp_amount" },
      },
      create: {
        orderId: order.id,
        key: "vnp_amount",
        value: String(amount),
      },
      update: {
        value: String(amount),
      },
    });
  } catch (err) {
    console.error("[vnpay/create] Failed to store txn metadata", err);
    // Non-fatal — continue even if meta storage fails
  }

  return NextResponse.json({ paymentUrl: paymentUrl.toString() });
}
