import Link from "next/link";
import Image from "next/image";
import { Heart, Plus } from "lucide-react";
import { imageUrl } from "@/lib/utils";
import {
  discountPercent,
  formatCurrency,
  isProductNew,
  swatchColorsFromVariants,
} from "@/lib/utils";
import {
  ProductAddToCart,
  ProductAddToWishlist,
} from "@/components/product-quick-action";

type ProductCardProps = {
  variant?: "default" | "catalog";
  product: {
    id: bigint;
    name: string;
    slug: string;
    priceMin: bigint | null;
    priceMax: bigint | null;
    compareAtPriceMin?: bigint | null;
    compareAtPriceMax?: bigint | null;
    stockStatus: string;
    publishedAt?: Date | null;
    isFeatured?: boolean;
    primaryCategory?: { name: string } | null;
    images?: { path: string }[];
    variants?: { id: bigint; optionValues?: unknown }[];
  };
};

export function ProductCard({ product, variant = "default" }: ProductCardProps) {
  if (variant === "catalog") {
    return <ProductCardCatalog product={product} />;
  }
  return <ProductCardDefault product={product} />;
}

function ProductCardDefault({ product }: { product: ProductCardProps["product"] }) {
  const image = imageUrl(product.images?.[0]?.path);
  const price =
    product.priceMax && product.priceMax !== product.priceMin
      ? `${formatCurrency(product.priceMin)} - ${formatCurrency(product.priceMax)}`
      : formatCurrency(product.priceMin);

  const variantId = product.variants?.[0]?.id;

  return (
    <article className="product-card">
      <Link href={`/product/${product.slug}`} className="product-card__media">
        {image ? (
          <Image
            src={image}
            alt={product.name}
            width={400}
            height={500}
            sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
            style={{ objectFit: "cover" }}
          />
        ) : (
          <div className="flex h-full items-center justify-center text-sm uppercase tracking-[0.2em] text-zinc-400">
            Lumi Beauty
          </div>
        )}
      </Link>

      <div className="product-card__body">
        <div className="flex items-center justify-between gap-3">
          <span className="marketing-text">
            {product.primaryCategory?.name ?? "Lumi Beauty"}
          </span>
          <span
            className={`badge ${
              product.stockStatus === "instock" ? "badge-success" : "badge-warning"
            }`}
          >
            {product.stockStatus === "instock" ? "Sẵn hàng" : "Đặt trước"}
          </span>
        </div>

        <div className="grid gap-2">
          <Link href={`/product/${product.slug}`} className="product-title">
            {product.name}
          </Link>
          <div className="price-line">
            <span className="text-sm font-extrabold uppercase tracking-[0.12em]">
              {price}
            </span>
          </div>
        </div>

        <div className="mt-2 flex items-center gap-2">
          <ProductAddToCart
            productId={product.id}
            variantId={variantId}
            returnTo="/cart"
          />
          <ProductAddToWishlist
            productId={product.id}
            variantId={variantId}
            returnTo="/wishlist"
            className="btn-ghost !rounded-full !p-3"
          />
        </div>
      </div>
    </article>
  );
}

function ProductCardCatalog({ product }: { product: ProductCardProps["product"] }) {
  const imgs = product.images ?? [];
  const main = imageUrl(imgs[0]?.path);
  const imgTotal = Math.max(1, imgs.filter((i) => i.path).length);
  const pct = discountPercent(product.priceMin, product.compareAtPriceMin ?? null);
  const showNew =
    pct == null && (product.isFeatured === true || isProductNew(product.publishedAt ?? null));

  const displayPrice =
    product.priceMax && product.priceMin != null && product.priceMax !== product.priceMin
      ? `${formatCurrency(product.priceMin)} – ${formatCurrency(product.priceMax)}`
      : formatCurrency(product.priceMin);

  const compare =
    product.compareAtPriceMin != null &&
    product.priceMin != null &&
    product.compareAtPriceMin > product.priceMin
      ? formatCurrency(product.compareAtPriceMin)
      : null;

  const variantId = product.variants?.[0]?.id;
  const swatches = swatchColorsFromVariants(product.variants ?? [], 4);
  const totalV = product.variants?.length ?? 0;
  const moreSwatches =
    totalV > swatches.length ? totalV - swatches.length : 0;

  const hot = product.isFeatured === true;
  const starFilled = Math.round((product as { rating?: number }).rating ?? 0);
  const hasRating = (product as { rating?: number }).rating != null && starFilled > 0;

  return (
    <article className="product-card product-card--catalog">
      <div className="product-card__media product-card__media--catalog product-card__media--plp">
        <Link href={`/product/${product.slug}`} className="product-card__media-link" tabIndex={-1}>
          {main ? (
            <Image
              src={main}
              alt={product.name}
              width={400}
              height={500}
              sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
              style={{ objectFit: "cover" }}
            />
          ) : (
            <div className="product-card__media-placeholder">Lumi</div>
          )}
        </Link>

        <div
          className="product-card__badges"
          aria-hidden={!((pct != null && pct > 0) || showNew || hot)}
        >
          {pct != null && pct > 0 ? (
            <span className="product-card__badge product-card__badge--sale">-{pct}%</span>
          ) : null}
          {hot ? (
            <span className="product-card__badge product-card__badge--hot">HOT</span>
          ) : null}
          {showNew ? (
            <span className="product-card__badge product-card__badge--new">NEW</span>
          ) : null}
        </div>

        {imgTotal > 1 ? (
          <span className="product-card__img-count">
            1/{imgTotal}
          </span>
        ) : null}

        <div className="product-card__quick-actions product-card__quick-actions--plp">
          <ProductAddToWishlist
            productId={product.id}
            variantId={variantId}
            returnTo="/wishlist"
            className="product-card__action-btn product-card__action-btn--wishlist"
          />
          <ProductAddToCart
            productId={product.id}
            variantId={variantId}
            returnTo="/cart"
          />
        </div>
      </div>

      <div className="product-card__body product-card__body--catalog">
        <span className="product-card__eyebrow">
          {product.primaryCategory?.name ?? "Trending"}
        </span>
        <Link href={`/product/${product.slug}`} className="product-card__title-link">
          {product.name}
        </Link>
        {hasRating ? (
        <div className="product-card__stars" aria-label={`${starFilled}/5 sao`}>
          {Array.from({ length: 5 }).map((_, i) => (
            <span key={i} className={i < starFilled ? "is-on" : ""}>
              ★
            </span>
          ))}
        </div>
        ) : null}
        <div className="product-card__prices">
          <span className="product-card__price-sale">{displayPrice}</span>
          {compare ? (
            <span className="product-card__price-compare">{compare}</span>
          ) : null}
        </div>
        {swatches.length ? (
          <div className="product-card__swatches" aria-label="Màu sắc">
            {swatches.map((c, i) => (
              <span
                key={`${c}-${i}`}
                className="product-card__swatch"
                style={{ backgroundColor: c }}
                title="Biến thể"
              />
            ))}
            {moreSwatches > 0 ? (
              <span className="product-card__swatch-more">+{moreSwatches}</span>
            ) : null}
          </div>
        ) : null}
      </div>
    </article>
  );
}
