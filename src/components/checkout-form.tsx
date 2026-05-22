"use client";

import { useActionState, useEffect, useRef, useState } from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { CheckCircle, CreditCard, Truck, Package } from "lucide-react";
import { placeOrderAction } from "@/app/actions/checkout";
import { formatCurrency, imageUrl } from "@/lib/utils";

type CartItem = {
  id: bigint;
  productName: string;
  variantName: string | null;
  sku: string | null;
  quantity: number;
  unitPrice: bigint;
  lineTotal: bigint;
  product: {
    slug: string;
    images: { path: string }[];
  };
};

type CheckoutFormProps = {
  user: { name: string; email: string; phone: string | null } | null;
  defaultAddress: {
    firstName: string;
    lastName: string | null;
    phone: string | null;
    email: string | null;
    city: string | null;
    state: string | null;
    addressLine1: string;
    addressLine2: string | null;
  } | null;
  cart: {
    id: bigint;
    items: CartItem[];
    subTotal: bigint;
    discountTotal: bigint;
    grandTotal: bigint;
    couponCode: string | null;
  };
  /** Set by the checkout page when VNPay returns */
  paymentStatus?: string | null;
  paymentErrorCode?: string | null;
};

type Step = "info" | "confirm" | "success";

const SHIPPING_THRESHOLD = 500_000;

function SummaryPanel({ cart }: { cart: CheckoutFormProps["cart"] }) {
  const FREE_SHIPPING = cart.subTotal >= BigInt(SHIPPING_THRESHOLD);
  const shipping = FREE_SHIPPING ? 0n : 50_000n;
  const total = cart.subTotal - cart.discountTotal + shipping;

  return (
    <div className="co-summary">
      <h2 className="co-summary__title">Đơn hàng của bạn</h2>
      <ul className="co-summary__items">
        {cart.items.map((item) => {
          const img = imageUrl(item.product.images[0]?.path);
          return (
            <li key={item.id.toString()} className="co-summary__item">
              <div className="co-summary__item-img" style={{ position: "relative" }}>
                {img ? (
                  <Image src={img} alt={item.productName} fill sizes="64px" />
                ) : null}
                <span className="co-summary__item-qty">{item.quantity}</span>
              </div>
              <div className="co-summary__item-info">
                <span className="co-summary__item-name">{item.productName}</span>
                {item.variantName ? (
                  <span className="co-summary__item-variant">{item.variantName}</span>
                ) : null}
              </div>
              <span className="co-summary__item-price">
                {formatCurrency(item.lineTotal)}
              </span>
            </li>
          );
        })}
      </ul>

      <div className="co-summary__lines">
        <div className="co-summary__line">
          <span>Tạm tính</span>
          <span>{formatCurrency(cart.subTotal)}</span>
        </div>
        {cart.discountTotal > 0 ? (
          <div className="co-summary__line co-summary__line--disc">
            <span>Giảm {cart.couponCode ? `(${cart.couponCode})` : ""}</span>
            <span>−{formatCurrency(cart.discountTotal)}</span>
          </div>
        ) : null}
        <div className="co-summary__line">
          <span>Vận chuyển</span>
          <span>
            {FREE_SHIPPING ? (
              <strong style={{ color: "#166534" }}>Miễn phí</strong>
            ) : (
              formatCurrency(shipping)
            )}
          </span>
        </div>
      </div>

      <div className="co-summary__total">
        <span>Tổng cộng</span>
        <strong className="co-summary__total-price">{formatCurrency(total)}</strong>
      </div>
      <p className="co-summary__vat">Giá đã bao gồm VAT (nếu có)</p>
    </div>
  );
}

export function CheckoutForm({ user, defaultAddress, cart, paymentStatus, paymentErrorCode }: CheckoutFormProps) {
  const router = useRouter();
  const [step, setStep] = useState<Step>("info");
  const [orderResult, formAction, isPending] = useActionState(placeOrderAction, null);
  const [paymentMethod, setPaymentMethod] = useState("cod");
  const [paymentRedirecting, setPaymentRedirecting] = useState(false);
  const [paymentError, setPaymentError] = useState<string | null>(null);

  const FREE_SHIPPING = cart.subTotal >= BigInt(SHIPPING_THRESHOLD);

  // Holds form data when transitioning from info → confirm step.
  // Avoids DOM manipulation that fails on hydration.
  const capturedData = useRef<Record<string, string>>({});

  // If order placed successfully
  useEffect(() => {
    if (!orderResult?.ok) return;
    if (paymentMethod === "vnpay") {
      // For VNPay: initiate payment redirect instead of showing inline success
      setPaymentRedirecting(true);
      setPaymentError(null);
      fetch("/api/payment/vnpay/create", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ orderId: String(orderResult.orderId) }),
      })
        .then((r) => r.json())
        .then((data) => {
          if (data.paymentUrl) {
            window.location.href = data.paymentUrl;
          } else {
            setPaymentRedirecting(false);
            setPaymentError(data.error ?? "Không thể khởi tạo thanh toán VNPay.");
          }
        })
        .catch(() => {
          setPaymentRedirecting(false);
          setPaymentError("Lỗi kết nối. Vui lòng thử lại.");
        });
    } else {
      setStep("success");
      router.prefetch("/account");
    }
  }, [orderResult, paymentMethod, router]);

  // Show payment result when VNPay returns to checkout page
  if (step === "info" && paymentStatus) {
    return (
      <div className="co-success">
        <div className="co-success__icon">
          {paymentStatus === "success" ? (
            <CheckCircle size={56} />
          ) : (
            <CheckCircle size={56} style={{ color: "#dc2626" }} />
          )}
        </div>
        <h1 className="co-success__title">
          {paymentStatus === "success"
            ? "Thanh toán thành công!"
            : paymentStatus === "failed"
            ? "Thanh toán thất bại"
            : "Lỗi thanh toán"}
        </h1>
        <p className="co-success__msg">
          {paymentStatus === "success"
            ? "Cảm ơn bạn! Đơn hàng đã được xác nhận và đang chờ xử lý."
            : paymentStatus === "failed"
            ? `Thanh toán không thành công. Mã lỗi: ${paymentErrorCode ?? "unknown"}. Vui lòng thử lại hoặc chọn phương thức khác.`
            : "Đã xảy ra lỗi trong quá trình thanh toán. Vui lòng thử lại."}
        </p>
        <div className="co-success__actions">
          <button className="btn-primary" onClick={() => router.push("/account")}>
            Xem đơn hàng
          </button>
          <button className="btn-secondary" onClick={() => router.push("/shop")}>
            Tiếp tục mua sắm
          </button>
        </div>
      </div>
    );
  }

  if (step === "success" && orderResult?.ok) {
    return (
      <div className="co-success">
        <div className="co-success__icon">
          <CheckCircle size={56} />
        </div>
        <h1 className="co-success__title">
          {paymentMethod === "vnpay" ? "Đơn hàng đang chờ thanh toán…" : "Đặt hàng thành công!"}
        </h1>
        <p className="co-success__order">
          Mã đơn hàng: <strong>{orderResult.orderNumber}</strong>
        </p>
        {paymentMethod === "vnpay" && !paymentRedirecting ? (
          <>
            <p className="co-success__msg">
              {paymentError
                ? `Lỗi thanh toán: ${paymentError}`
                : "Đang chuyển hướng đến cổng thanh toán VNPay…"}
            </p>
            <div className="co-success__actions">
              <button className="btn-primary" onClick={() => router.push("/account")}>
                Xem đơn hàng
              </button>
              <button className="btn-secondary" onClick={() => router.push("/shop")}>
                Tiếp tục mua sắm
              </button>
            </div>
          </>
        ) : (
          <>
            <p className="co-success__msg">
              {paymentMethod === "vnpay"
                ? "Bạn sẽ được chuyển hướng đến cổng thanh toán VNPay để hoàn tất. Không đóng trình duyệt."
                : "Cảm ơn bạn đã đặt hàng tại Lumi Beauty. Đơn hàng sẽ được xử lý và giao trong 2–5 ngày làm việc."}
            </p>
            <div className="co-success__actions">
              <button
                className="btn-primary"
                onClick={() => router.push(`/account?highlight=${orderResult.orderNumber}`)}
              >
                Xem đơn hàng
              </button>
              <button className="btn-secondary" onClick={() => router.push("/shop")}>
                Tiếp tục mua sắm
              </button>
            </div>
          </>
        )}
      </div>
    );
  }

  if (step === "confirm") {
    const d = capturedData.current;
    const billingLine = [d.firstName, d.lastName].filter(Boolean).join(" ")
      + (d.phone ? ` · ${d.phone}` : "")
      + (d.email ? ` · ${d.email}` : "")
      + (d.addressLine1 ? `\n${d.addressLine1}` : "")
      + (d.addressLine2 ? `, ${d.addressLine2}` : "")
      + (d.city || d.state ? `\n${[d.city, d.state].filter(Boolean).join(", ")}` : "");

    return (
      <div className="co-layout">
        <div className="co-main">
          <button className="co-back-btn" onClick={() => setStep("info")}>
            ← Quay lại
          </button>
          <h1 className="co-title">Xác nhận đơn hàng</h1>
          <p className="co-sub">Vui lòng kiểm tra thông tin trước khi đặt hàng.</p>

          <div className="co-confirm-grid">
            <div className="co-confirm-section">
              <h3 className="co-confirm-section__title">
                <Package size={16} /> Thông tin thanh toán
              </h3>
              <p className="co-confirm-val" style={{ whiteSpace: "pre-line" }}>
                {billingLine}
              </p>
            </div>
            <div className="co-confirm-section">
              <h3 className="co-confirm-section__title">
                <Truck size={16} aria-hidden /> Vận chuyển
              </h3>
              <p className="co-confirm-val">
                {FREE_SHIPPING ? "Miễn phí vận chuyển" : "Giao hàng tiêu chuẩn — 50.000đ"}
              </p>
            </div>
            <div className="co-confirm-section">
              <h3 className="co-confirm-section__title">
                <CreditCard size={16} /> Thanh toán
              </h3>
              <p className="co-confirm-val">
                {paymentMethod === "cod"
                  ? "Thanh toán khi nhận hàng (COD)"
                  : paymentMethod === "vnpay"
                  ? "VNPay — thanh toán trực tuyến"
                  : "Chuyển khoản ngân hàng"}
              </p>
            </div>
          </div>

          <form action={formAction}>
            <input type="hidden" name="paymentMethod" value={paymentMethod} />
            <input type="hidden" name="firstName" value={d.firstName ?? ""} />
            <input type="hidden" name="lastName" value={d.lastName ?? ""} />
            <input type="hidden" name="phone" value={d.phone ?? ""} />
            <input type="hidden" name="email" value={d.email ?? ""} />
            <input type="hidden" name="addressLine1" value={d.addressLine1 ?? ""} />
            <input type="hidden" name="addressLine2" value={d.addressLine2 ?? ""} />
            <input type="hidden" name="city" value={d.city ?? ""} />
            <input type="hidden" name="state" value={d.state ?? ""} />
            <input type="hidden" name="customerNote" value={d.customerNote ?? ""} />

            {orderResult && !orderResult.ok ? (
              <div className="error-box" role="alert">
                {orderResult.message}
              </div>
            ) : null}

            <button
              type="submit"
              className="btn-primary btn-primary--full"
              disabled={isPending}
            >
              {isPending ? "Đang xử lý…" : "Đặt hàng ngay"}
            </button>
          </form>
        </div>
        <aside className="co-sidebar">
          <SummaryPanel cart={cart} />
        </aside>
      </div>
    );
  }

  // Step 1: info
  return (
    <div className="co-layout">
      <div className="co-main">
        <h1 className="co-title">Thông tin thanh toán</h1>

        <form
          id="co-info-form"
          onSubmit={(e) => {
            e.preventDefault();
            const fd = new FormData(e.currentTarget);
            capturedData.current = {
              firstName: String(fd.get("firstName") ?? ""),
              lastName: String(fd.get("lastName") ?? ""),
              phone: String(fd.get("phone") ?? ""),
              email: String(fd.get("email") ?? ""),
              addressLine1: String(fd.get("addressLine1") ?? ""),
              addressLine2: String(fd.get("addressLine2") ?? ""),
              city: String(fd.get("city") ?? ""),
              state: String(fd.get("state") ?? ""),
              customerNote: String(fd.get("customerNote") ?? ""),
            };
            setStep("confirm");
          }}
          className="co-form"
        >
          <div className="co-form-row">
            <div className="form-field">
              <label htmlFor="co-firstName">Họ *</label>
              <input
                type="text"
                id="co-firstName"
                name="firstName"
                className="form-input"
                defaultValue={defaultAddress?.firstName ?? user?.name.split(" ").slice(0, -1).join(" ") ?? ""}
                required
                autoComplete="given-name"
              />
            </div>
            <div className="form-field">
              <label htmlFor="co-lastName">Tên *</label>
              <input
                type="text"
                id="co-lastName"
                name="lastName"
                className="form-input"
                defaultValue={defaultAddress?.lastName ?? user?.name.split(" ").slice(-1)[0] ?? ""}
                required
                autoComplete="family-name"
              />
            </div>
          </div>

          <div className="co-form-row">
            <div className="form-field">
              <label htmlFor="co-phone">Số điện thoại *</label>
              <input
                type="tel"
                id="co-phone"
                name="phone"
                className="form-input"
                defaultValue={defaultAddress?.phone ?? user?.phone ?? ""}
                placeholder="0901 234 567"
                required
                autoComplete="tel"
              />
            </div>
            <div className="form-field">
              <label htmlFor="co-email">Email *</label>
              <input
                type="email"
                id="co-email"
                name="email"
                className="form-input"
                defaultValue={defaultAddress?.email ?? user?.email ?? ""}
                required
                autoComplete="email"
              />
            </div>
          </div>

          <div className="co-form-section-title">Địa chỉ giao hàng</div>

          <div className="form-field">
            <label htmlFor="co-address">Địa chỉ cụ thể *</label>
            <input
              type="text"
              id="co-address"
              name="addressLine1"
              className="form-input"
              defaultValue={defaultAddress?.addressLine1 ?? ""}
              placeholder="Số nhà, tên đường, phường/xã"
              required
              autoComplete="address-line1"
            />
          </div>

          <div className="form-field">
            <label htmlFor="co-address2">Địa chỉ bổ sung</label>
            <input
              type="text"
              id="co-address2"
              name="addressLine2"
              className="form-input"
              defaultValue={defaultAddress?.addressLine2 ?? ""}
              placeholder="Tòa nhà, tầng, cửa hàng…"
              autoComplete="address-line2"
            />
          </div>

          <div className="co-form-row">
            <div className="form-field">
              <label htmlFor="co-city">Tỉnh / Thành phố *</label>
              <select
                id="co-city"
                name="city"
                className="form-input"
                required
                autoComplete="address-level1"
                defaultValue={defaultAddress?.city ?? ""}
              >
                <option value="" disabled>Chọn Tỉnh / Thành phố</option>
                <option value="TP. Hồ Chí Minh">TP. Hồ Chí Minh</option>
                <option value="Hà Nội">Hà Nội</option>
                <option value="Đà Nẵng">Đà Nẵng</option>
                <option value="Hải Phòng">Hải Phòng</option>
                <option value="Cần Thơ">Cần Thơ</option>
                <option value="An Giang">An Giang</option>
                <option value="Bà Rịa - Vũng Tàu">Bà Rịa - Vũng Tàu</option>
                <option value="Bắc Giang">Bắc Giang</option>
                <option value="Bắc Kạn">Bắc Kạn</option>
                <option value="Bạc Liêu">Bạc Liêu</option>
                <option value="Bắc Ninh">Bắc Ninh</option>
                <option value="Bến Tre">Bến Tre</option>
                <option value="Bình Định">Bình Định</option>
                <option value="Bình Dương">Bình Dương</option>
                <option value="Bình Phước">Bình Phước</option>
                <option value="Bình Thuận">Bình Thuận</option>
                <option value="Cà Mau">Cà Mau</option>
                <option value="Cao Bằng">Cao Bằng</option>
                <option value="Đắk Lắk">Đắk Lắk</option>
                <option value="Đắk Nông">Đắk Nông</option>
                <option value="Điện Biên">Điện Biên</option>
                <option value="Đồng Nai">Đồng Nai</option>
                <option value="Đồng Tháp">Đồng Tháp</option>
                <option value="Gia Lai">Gia Lai</option>
                <option value="Hà Giang">Hà Giang</option>
                <option value="Hà Nam">Hà Nam</option>
                <option value="Hà Tĩnh">Hà Tĩnh</option>
                <option value="Hải Dương">Hải Dương</option>
                <option value="Hậu Giang">Hậu Giang</option>
                <option value="Hòa Bình">Hòa Bình</option>
                <option value="Hưng Yên">Hưng Yên</option>
                <option value="Khánh Hòa">Khánh Hòa</option>
                <option value="Kiên Giang">Kiên Giang</option>
                <option value="Kon Tum">Kon Tum</option>
                <option value="Lai Châu">Lai Châu</option>
                <option value="Lâm Đồng">Lâm Đồng</option>
                <option value="Lạng Sơn">Lạng Sơn</option>
                <option value="Lào Cai">Lào Cai</option>
                <option value="Long An">Long An</option>
                <option value="Nam Định">Nam Định</option>
                <option value="Nghệ An">Nghệ An</option>
                <option value="Ninh Bình">Ninh Bình</option>
                <option value="Ninh Thuận">Ninh Thuận</option>
                <option value="Phú Thọ">Phú Thọ</option>
                <option value="Quảng Bình">Quảng Bình</option>
                <option value="Quảng Bình">Quảng Bình</option>
                <option value="Quảng Nam">Quảng Nam</option>
                <option value="Quảng Ngãi">Quảng Ngãi</option>
                <option value="Quảng Ninh">Quảng Ninh</option>
                <option value="Quảng Trị">Quảng Trị</option>
                <option value="Sóc Trăng">Sóc Trăng</option>
                <option value="Sơn La">Sơn La</option>
                <option value="Tây Ninh">Tây Ninh</option>
                <option value="Thái Bình">Thái Bình</option>
                <option value="Thái Nguyên">Thái Nguyên</option>
                <option value="Thanh Hóa">Thanh Hóa</option>
                <option value="Thừa Thiên Huế">Thừa Thiên Huế</option>
                <option value="Tiền Giang">Tiền Giang</option>
                <option value="Trà Vinh">Trà Vinh</option>
                <option value="Tuyên Quang">Tuyên Quang</option>
                <option value="Vĩnh Long">Vĩnh Long</option>
                <option value="Vĩnh Phúc">Vĩnh Phúc</option>
                <option value="Yên Bái">Yên Bái</option>
              </select>
            </div>
            <div className="form-field">
              <label htmlFor="co-state">Quận / Huyện</label>
              <input
                type="text"
                id="co-state"
                name="state"
                className="form-input"
                defaultValue={defaultAddress?.state ?? ""}
                placeholder="Quận 1"
                autoComplete="address-level2"
              />
            </div>
          </div>

          <div className="form-field">
            <label htmlFor="co-note">Ghi chú đơn hàng (tùy chọn)</label>
            <textarea
              id="co-note"
              name="customerNote"
              className="form-input"
              rows={3}
              placeholder="Hướng dẫn giao hàng, yêu cầu đặc biệt…"
            />
          </div>

          <div className="co-form-section-title">Phương thức thanh toán</div>

          <div className="co-payment-methods" role="radiogroup" aria-label="Phương thức thanh toán">
            <label className={`co-payment-opt ${paymentMethod === "cod" ? "is-selected" : ""}`}>
              <input
                type="radio"
                name="paymentMethodSel"
                value="cod"
                checked={paymentMethod === "cod"}
                onChange={() => setPaymentMethod("cod")}
              />
              <div className="co-payment-opt__icon">
                <Package size={22} />
              </div>
              <div className="co-payment-opt__info">
                <strong>Thanh toán khi nhận hàng (COD)</strong>
                <span>Trả tiền mặt hoặc chuyển khoản khi nhận được hàng</span>
              </div>
            </label>

            <label className={`co-payment-opt ${paymentMethod === "vnpay" ? "is-selected" : ""}`}>
              <input
                type="radio"
                name="paymentMethodSel"
                value="vnpay"
                checked={paymentMethod === "vnpay"}
                onChange={() => setPaymentMethod("vnpay")}
              />
              <div className="co-payment-opt__icon">
                <CreditCard size={22} />
              </div>
              <div className="co-payment-opt__info">
                <strong>VNPay</strong>
                <span>Thanh toán trực tuyến qua ATM, Visa, Mastercard, QR</span>
              </div>
            </label>

            <label className={`co-payment-opt ${paymentMethod === "bank" ? "is-selected" : ""}`}>
              <input
                type="radio"
                name="paymentMethodSel"
                value="bank"
                checked={paymentMethod === "bank"}
                onChange={() => setPaymentMethod("bank")}
              />
              <div className="co-payment-opt__icon">
                <CreditCard size={22} />
              </div>
              <div className="co-payment-opt__info">
                <strong>Chuyển khoản ngân hàng</strong>
                <span>Thanh toán trước qua tài khoản ngân hàng (Miễn phí vận chuyển)</span>
              </div>
            </label>
          </div>

          <button type="submit" className="btn-primary btn-primary--full">
            Tiếp tục
          </button>
        </form>
      </div>

      <aside className="co-sidebar">
        <SummaryPanel cart={cart} />
      </aside>
    </div>
  );
}
