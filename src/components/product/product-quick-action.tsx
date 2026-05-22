"use client";

import { useActionState, useEffect, useState, useRef } from "react";
import { Heart, ShoppingBag } from "lucide-react";
import {
  addToCartAction,
  toggleWishlistAction,
  type CommerceActionResult,
} from "@/app/actions/commerce";
import { useToast } from "@/components/ui/toast-provider";

type ProductAddToCartProps = {
  productId: bigint;
  variantId?: bigint | null;
  returnTo?: string;
};

export function ProductAddToCart({
  productId,
  variantId,
  returnTo = "/cart",
}: ProductAddToCartProps) {
  const [state, action, isPending] = useActionState(
    (_s: CommerceActionResult | null, formData: FormData) =>
      addToCartAction(formData),
    null,
  );

  // Redirect on success
  useEffect(() => {
    if (state?.ok && state.redirectTo) {
      window.location.href = state.redirectTo;
    }
  }, [state]);

  return (
    <form action={action}>
      <input type="hidden" name="productId" value={productId.toString()} />
      <input
        type="hidden"
        name="productVariantId"
        value={variantId ? variantId.toString() : ""}
      />
      <input type="hidden" name="returnTo" value={returnTo} />
      <button
        className="product-card__action-btn product-card__action-btn--cart"
        type="submit"
        disabled={isPending}
        aria-label="Mua nhanh"
        title="Mua nhanh"
      >
        {isPending ? (
          <svg className="loading-spinner" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" aria-hidden>
            <path d="M21 12a9 9 0 1 1-6.219-8.56" />
          </svg>
        ) : (
          <ShoppingBag size={14} aria-hidden />
        )}
      </button>
    </form>
  );
}

/* ── Wishlist ───────────────────────────────────────────────────── */

type WishlistCookieKey = `wl_${string}`;

/** Read a cookie to know if this product+variant was added to wishlist. */
function readWlCookie(key: WishlistCookieKey): boolean {
  if (typeof document === "undefined") return false;
  return document.cookie.includes(`${key}=1`);
}

/** Write a wishlist cookie (30-day expiry). */
function writeWlCookie(key: WishlistCookieKey, present: boolean) {
  if (typeof document === "undefined") return;
  const maxAge = 60 * 60 * 24 * 30;
  document.cookie = `${key}=${present ? "1" : ""}; path=/; max-age=${present ? maxAge : 0}; SameSite=Lax`;
}

/** Action result shape from toggleWishlistAction. */
type ToggleResult = { ok: boolean; added: boolean; message: string } | null;

/**
 * Wishlist toggle button.
 *
 * - Lần 1 nhấn  → thêm vào wishlist (trái tim đỏ) + toast "Đã thêm…"
 * - Lần 2 nhấn  → xóa khỏi wishlist (trái tim outline) + toast "Đã xóa…"
 * - Luôn clickable — không disabled.
 */
export function ProductAddToWishlist({
  productId,
  variantId,
  returnTo,
  isInWishlist: initialInWishlist,
  className,
}: ProductAddToCartProps & { isInWishlist?: boolean; className?: string }) {
  const { success, error } = useToast();

  const cookieKey: WishlistCookieKey = `wl_${productId}_${variantId ?? "novariant"}`;

  // Server renders with initialInWishlist ?? false (never reads document.cookie on server).
  // After hydration, a one-time effect updates from cookie when no server state was provided.
  const [inWishlist, setInWishlist] = useState<boolean>(
    initialInWishlist ?? false,
  );

  useEffect(() => {
    if (initialInWishlist === undefined) {
      setInWishlist(readWlCookie(cookieKey));
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Track pending state so the user can see the toggle is happening
  const [pending, setPending] = useState(false);

  const [state, action] = useActionState<
    ToggleResult,
    FormData
  >(
    (_s, formData: FormData) => toggleWishlistAction(formData),
    null,
  );

  // Keep a ref of the state before the latest effect ran,
  // so we can revert to the correct value on error.
  const prevState = useRef<boolean | null>(null);

  useEffect(() => {
    if (!state) return;

    if (state.ok) {
      const nowInWishlist = state.added;
      setInWishlist(nowInWishlist);
      setPending(false);
      writeWlCookie(cookieKey, nowInWishlist);

      if (state.added) {
        success(state.message);
      } else {
        success(state.message);
      }
    } else {
      // Revert to what the server actually had before this toggle
      const revertTo = prevState.current ?? false;
      setInWishlist(revertTo);
      setPending(false);
      writeWlCookie(cookieKey, revertTo);
      error(state.message);
    }

    prevState.current = null;
  }, [state, cookieKey, success, error]);

  function handleClick() {
    if (pending) return;
    // Save current state so we can revert on failure
    prevState.current = inWishlist;
    // Optimistic toggle
    const next = !inWishlist;
    setInWishlist(next);
    setPending(true);
  }

  return (
    <form
      action={action}
      onSubmit={handleClick}
      className={className}
    >
      <input type="hidden" name="productId" value={productId.toString()} />
      <input
        type="hidden"
        name="productVariantId"
        value={variantId ? variantId.toString() : ""}
      />
      <input type="hidden" name="returnTo" value={returnTo ?? ""} />
      <button
        aria-label={inWishlist ? "Xóa khỏi wishlist" : "Lưu wishlist"}
        className={`wishlist-btn${inWishlist ? " is-in-wishlist" : ""}`}
        type="submit"
        disabled={pending}
        aria-pressed={inWishlist}
        suppressHydrationWarning
      >
        <Heart
          size={18}
          strokeWidth={inWishlist ? 0 : 2}
          fill={inWishlist ? "#ef4444" : "none"}
          color={inWishlist ? "#ef4444" : "currentColor"}
          aria-hidden
        />
      </button>
    </form>
  );
}
