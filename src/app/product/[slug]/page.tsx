import Link from "next/link";
import Image from "next/image";
import { ShieldCheck, Truck } from "lucide-react";
import { notFound } from "next/navigation";
import { ProductCard } from "@/components/product/product-card";
import { ProductDetailActions } from "@/components/product/product-detail-actions";
import { ProductReviews } from "@/components/product/product-reviews";
import { getProductData, getProductReviews } from "@/lib/store";
import { getCurrentUser } from "@/lib/auth";
import { discountPercent, formatCurrency, imageUrl } from "@/lib/utils";

export const dynamic = "force-dynamic";
export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const data = await getProductData(slug);
  if (!data) return { title: "Sản phẩm — Lumi Beauty" };
  return {
    title: `${data.product.name} — Lumi Beauty`,
    description: data.product.excerpt ?? data.product.name,
  };
}

export default async function ProductPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const [data, user] = await Promise.all([
    getProductData(slug),
    getCurrentUser(),
  ]);
  if (!data) notFound();

  const reviewData = await getProductReviews(data.product.id);

  const product = data.product;
  const pct = discountPercent(product.priceMin, product.compareAtPriceMin ?? null);
  const outOfStock = product.stockStatus !== "instock";

  const meta = (product.meta ?? {}) as Record<string, unknown>;
  const metaColors = Array.isArray(meta.colors) ? (meta.colors as string[]) : [];
  const metaSizes = Array.isArray(meta.sizes) ? (meta.sizes as string[]) : [];

  const priceDisplay =
    product.priceMax && product.priceMax !== product.priceMin
      ? `${formatCurrency(product.priceMin)} – ${formatCurrency(product.priceMax)}`
      : formatCurrency(product.priceMin);

  const compareAt =
    product.compareAtPriceMin != null &&
    product.priceMin != null &&
    product.compareAtPriceMin > product.priceMin
      ? formatCurrency(product.compareAtPriceMin)
      : null;

  const mainImg = imageUrl(product.images[0]?.path);

  return (
    <div className="product-detail-page">
      <header className="product-detail-page__breadcrumb">
        <div className="container-shell">
          <nav aria-label="Breadcrumb">
            <Link href="/">Trang chủ</Link>
            <span aria-hidden> / </span>
            <Link href="/shop">Sản phẩm</Link>
            {product.primaryCategory ? (
              <>
                <span aria-hidden> / </span>
                <Link href={`/shop?category=${product.primaryCategory.slug}`}>
                  {product.primaryCategory.name}
                </Link>
              </>
            ) : null}
          </nav>
        </div>
      </header>

      <div className="product-detail-page__layout container-shell">
        <div className="product-detail-page__gallery">
          {mainImg ? (
            <div className="product-detail-page__main-img" style={{ position: "relative" }}>
              <Image src={mainImg} alt={product.name} fill sizes="(max-width: 768px) 100vw, 50vw" />
            </div>
          ) : (
            <div className="product-detail-page__main-img product-detail-page__main-img--empty">
              Lumi Beauty
            </div>
          )}

          {product.images.length > 1 && (
            <div className="product-detail-page__thumbs">
              {product.images.slice(0, 5).map((img) => {
                const url = imageUrl(img.path);
                return url ? (
                  <div key={img.id.toString()} className="product-detail-page__thumb" style={{ position: "relative" }}>
                    <Image src={url} alt="" fill sizes="120px" />
                  </div>
                ) : null;
              })}
            </div>
          )}
        </div>

        <div className="product-detail-page__info">
          <div className="product-info__category">
            {product.primaryCategory?.name ?? "Lumi Beauty"}
          </div>
          <h1 className="product-info__name">{product.name}</h1>

          {compareAt ? (
            <div className="product-info__price-row">
              <span className="product-info__price-sale">{priceDisplay}</span>
              <span className="product-info__price-compare">{compareAt}</span>
              {pct != null && pct > 0 ? (
                <span className="product-info__badge product-info__badge--sale">-{pct}%</span>
              ) : null}
            </div>
          ) : (
            <div className="product-info__price-row">
              <span className="product-info__price">{priceDisplay}</span>
            </div>
          )}

          {product.excerpt ? (
            <p className="product-info__excerpt">{product.excerpt}</p>
          ) : null}

          <span
            className={`product-info__stock ${
              outOfStock ? "product-info__stock--out" : "product-info__stock--in"
            }`}
          >
            {outOfStock ? "Hết hàng" : "Còn hàng"}
          </span>

          <ProductDetailActions
            productId={product.id}
            productName={product.name}
            variants={product.variants}
            metaColors={metaColors}
            metaSizes={metaSizes}
            outOfStock={outOfStock}
          />

          <div className="product-info__trust">
            <div className="product-info__trust-row">
              <Truck size={16} aria-hidden />
              <span>Giao hàng nhanh 2–5 ngày làm việc toàn quốc</span>
            </div>
            <div className="product-info__trust-row">
              <ShieldCheck size={16} aria-hidden />
              <span>Đổi trả miễn phí trong 30 ngày</span>
            </div>
          </div>

          {product.description ? (
            <div className="product-info__description">
              <h2 className="product-info__section-title">Mô tả sản phẩm</h2>
              <div
                className="product-info__desc-body content-body"
                dangerouslySetInnerHTML={{ __html: product.description }}
              />
            </div>
          ) : null}

          {product.tagRelations.length ? (
            <div className="product-info__tags">
              {product.tagRelations.map((r) => (
                <Link
                  key={r.id.toString()}
                  href={`/shop?tag=${r.tag.slug}`}
                  className="product-info__tag"
                >
                  #{r.tag.name}
                </Link>
              ))}
            </div>
          ) : null}
        </div>
      </div>

      {data.related.length ? (
        <section className="product-detail-page__related">
          <div className="container-shell">
            <h2 className="product-detail-page__related-title">Sản phẩm liên quan</h2>
            <div className="product-grid product-grid--4">
              {data.related.map((item) => (
                <ProductCard key={item.id.toString()} product={item} variant="catalog" />
              ))}
            </div>
          </div>
        </section>
      ) : null}

      <div className="container-shell">
        <ProductReviews
          productId={data.product.id.toString()}
          reviews={reviewData.reviews}
          stats={reviewData.stats}
          userLoggedIn={!!user}
        />
      </div>
    </div>
  );
}
