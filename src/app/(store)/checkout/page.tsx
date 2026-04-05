import Link from "next/link";
import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth";
import { getUserWithAddress } from "@/lib/auth";
import { getCartData } from "@/lib/store";
import { CheckoutForm } from "@/components/checkout-form";
import { Logo } from "@/components/logo";

export const metadata = { title: "Thanh toán — Nike Performance Store" };

export default async function CheckoutPage({
  searchParams,
}: {
  searchParams: Promise<{ payment?: string; code?: string }>;
}) {
  const user = await getCurrentUser();
  const [userData, cart, params] = user
    ? await Promise.all([getUserWithAddress(user.id), getCartData(), searchParams])
    : await Promise.all([Promise.resolve(null), getCartData(), searchParams]);

  const defaultAddress = userData?.defaultAddr ?? null;
  const paymentStatus = params.payment;
  const paymentCode = params.code;

  if (!cart || cart.items.length === 0) {
    redirect("/cart");
  }

  return (
    <div className="checkout-page">
      <header className="checkout-page__header">
        <div className="checkout-page__header-inner">
          <Link href="/" className="checkout-page__logo" aria-label="Nike Performance Store">
            <Logo href={null} />
          </Link>
          <nav className="checkout-page__crumb" aria-label="Breadcrumb">
            <Link href="/cart">Giỏ hàng</Link>
            <span aria-hidden> / </span>
            <span>Thanh toán</span>
          </nav>
        </div>
      </header>

      <div className="checkout-page__body">
        <CheckoutForm
          user={user ? { name: user.name, email: user.email, phone: user.phone } : null}
          defaultAddress={defaultAddress}
          cart={cart}
          paymentStatus={paymentStatus ?? null}
          paymentErrorCode={paymentCode ?? null}
        />
      </div>
    </div>
  );
}
