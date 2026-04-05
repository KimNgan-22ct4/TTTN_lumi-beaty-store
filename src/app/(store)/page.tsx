import Link from "next/link";
import Image from "next/image";
import {
  ArrowRight,
  Eye,
  Footprints,
  Package,
  Shirt,
  ShoppingBag,
  Sparkles,
  Truck,
} from "lucide-react";
import { ProductAddToWishlist } from "@/components/product-quick-action";
import { ProductCard } from "@/components/product-card";
import { getHomeData, getTrendingProducts } from "@/lib/store";
import { discountPercent, excerpt, formatCurrency, imageUrl } from "@/lib/utils";
import { getStoryCardDisplay } from "@/lib/post-display";

export const metadata = {
  title: "Nike Performance Store — Thời trang thể thao chính hãng",
  description: "Khám phá bộ sưu tập thời trang thể thao Nike chính hãng. Giày, trang phục và phụ kiện Nike cho mọi phong cách.",
};

const HERO_FALLBACK =
  "https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?auto=format&fit=crop&w=1920&q=82";

const FALLBACK_QUICK_CATS = [
  { href: "/shop", label: "Trang phục", Icon: Shirt },
  { href: "/shop", label: "Phụ kiện", Icon: Sparkles },
  { href: "/shop", label: "Túi xách", Icon: ShoppingBag },
  { href: "/shop", label: "Giày dép", Icon: Footprints },
] as const;

const ICONS = [Shirt, Sparkles, ShoppingBag, Footprints] as const;

export const revalidate = 60; // Revalidate homepage data every 60 seconds

export default async function HomePage({
  searchParams,
}: {
  searchParams: Promise<{ trend?: string }>;
}) {
  const { trend } = await searchParams;
  const trendSlug =
    typeof trend === "string" && trend.length > 0 ? trend : "all";

  const [data, trendingProducts] = await Promise.all([
    getHomeData(),
    getTrendingProducts(trendSlug === "all" ? undefined : trendSlug, 8),
  ]);

  // Hero: use first active "hero" banner, fall back to featured product image
  const heroBanner = data.banners.find((b) => b.location === "hero");
  const hero = data.heroProducts[0];
  const heroImage =
    heroBanner?.image || imageUrl(hero?.images[0]?.path) || HERO_FALLBACK;
  const heroTitle = heroBanner?.title || hero?.name || "Nike Store";
  const heroSubtitle = heroBanner?.subtitle || "fashion collection";
  const heroLink = heroBanner?.link ?? (hero ? `/product/${hero.slug}` : "/shop");
  const heroCta = heroBanner?.ctaText || "Shop Now";

  const flashCandidates = data.featuredProducts.filter(
    (p) =>
      p.compareAtPriceMin != null &&
      p.priceMin != null &&
      p.compareAtPriceMin > p.priceMin,
  );
  const flashProducts =
    flashCandidates.length > 0 ? flashCandidates : data.featuredProducts;

  const tabItems = [
    { slug: "all", label: "Tất cả" },
    ...data.categories.slice(0, 4).map((c) => ({
      slug: c.slug,
      label: c.name,
    })),
  ];

  const quickCats =
    data.categories.length > 0
      ? data.categories.slice(0, 4).map((c, i) => ({
          key: c.slug,
          href: `/shop?category=${encodeURIComponent(c.slug)}`,
          label: c.name,
          Icon: ICONS[i % ICONS.length]!,
        }))
      : FALLBACK_QUICK_CATS.map((c) => ({ key: c.label, ...c }));

  const bentoLeft = data.heroProducts[1] ?? data.featuredProducts[0];
  const bentoTop = data.heroProducts[2] ?? data.featuredProducts[1];
  const bentoSmall = data.newestProducts.slice(0, 2);

  return (
    <div className="home-root home-body">
      {/* Hero */}
      <section className="home-hero">
        <Image
          className="home-hero__img"
          src={heroImage}
          alt={heroTitle}
          fill
          sizes="100vw"
          priority
          style={{ objectFit: "cover" }}
        />
        <div className="home-hero__overlay" />
        {heroBanner?.link ? (
          <Link href={heroLink} className="home-hero__text">
            <h1 className="home-display home-hero__title">{heroTitle}</h1>
            <p className="home-hero__script">{heroSubtitle}</p>
            <span className="home-hero__cta">{heroCta}</span>
          </Link>
        ) : (
          <div className="home-hero__text">
            <h1 className="home-display home-hero__title">{heroTitle}</h1>
            <p className="home-hero__script">{heroSubtitle}</p>
            {heroBanner?.ctaText ? (
              <span className="home-hero__cta">{heroCta}</span>
            ) : null}
          </div>
        )}
      </section>

      <div className="container-shell home-section">
        {/* Category icons */}
        <nav className="home-cat-row" aria-label="Danh mục nhanh">
          {quickCats.map(({ key, href, label, Icon }) => (
            <Link key={key} href={href} className="home-cat-item">
              <span className="home-cat-icon">
                <Icon size={22} strokeWidth={1.25} />
              </span>
              <span className="home-cat-label">{label}</span>
            </Link>
          ))}
        </nav>

        {/* Bento */}
        <section className="home-bento" aria-label="Bộ sưu tập">
          <Link
            href={bentoLeft ? `/product/${bentoLeft.slug}` : "/shop"}
            className="home-bento__tall"
          >
            <Image
              src={
                imageUrl(bentoLeft?.images[0]?.path) ??
                "https://images.unsplash.com/photo-1469334031218-cc3820d34c1d?auto=format&fit=crop&w=800&q=80"
              }
              alt=""
              fill
              sizes="(max-width: 768px) 50vw, 30vw"
              className="home-bento__img"
              style={{ objectFit: "cover" }}
            />
            <span className="home-bento__btn">Shop Now</span>
          </Link>
          <div className="home-bento__right">
            <Link
              href={bentoTop ? `/product/${bentoTop.slug}` : "/shop"}
              className="home-bento__wide"
            >
              <Image
                src={
                  imageUrl(bentoTop?.images[0]?.path) ??
                  "https://images.unsplash.com/photo-1543163521-1bf539c55dd2?auto=format&fit=crop&w=1200&q=80"
                }
                alt=""
                fill
                sizes="(max-width: 768px) 100vw, 60vw"
                className="home-bento__img"
                style={{ objectFit: "cover" }}
              />
              <span className="home-bento__btn">Shop Now</span>
            </Link>
            <div className="home-bento__pair">
              {bentoSmall.map((p) => (
                <Link
                  key={p.id.toString()}
                  href={`/product/${p.slug}`}
                  className="home-bento__small"
                >
                  <Image
                    src={
                      imageUrl(p.images[0]?.path) ??
                      "https://images.unsplash.com/photo-1434389677669-e08b4cac3105?auto=format&fit=crop&w=600&q=80"
                    }
                    alt={p.name}
                    fill
                    sizes="(max-width: 768px) 50vw, 20vw"
                    className="home-bento__img"
                    style={{ objectFit: "cover" }}
                  />
                  <span className="home-bento__btn">Shop Now</span>
                </Link>
              ))}
            </div>
          </div>
        </section>
      </div>

      {/* Flash sale */}
      <section className="home-section home-section--tight">
        <div className="container-shell">
          <div className="home-section-head">
            <h2 className="home-display home-section-title">Flash Sale</h2>
            <Link href="/shop" className="home-link-all">
              Xem tất cả
              <ArrowRight size={16} />
            </Link>
          </div>
          <div className="home-flash-track">
            {flashProducts.map((product) => {
              const img = imageUrl(product.images[0]?.path);
              const pct = discountPercent(
                product.priceMin,
                product.compareAtPriceMin,
              );
              return (
                <article key={product.id.toString()} className="home-flash-card">
                  <div className="home-flash-card__visual">
                    {pct != null ? (
                      <span className="home-badge-sale">-{pct}%</span>
                    ) : null}
                    <div className="home-flash-card__actions">
                      <ProductAddToWishlist
                        productId={product.id}
                        variantId={product.variants?.[0]?.id}
                        returnTo="/wishlist"
                        className="home-flash-icon"
                      />
                      <Link
                        href={`/product/${product.slug}`}
                        className="home-flash-icon"
                        aria-label="Xem nhanh"
                      >
                        <Eye size={18} />
                      </Link>
                    </div>
                    <Link
                      href={`/product/${product.slug}`}
                      className="home-flash-card__media"
                    >
                      {img ? (
                        <Image
                          src={img}
                          alt={product.name}
                          fill
                          sizes="(max-width: 640px) 50vw, (max-width: 1024px) 25vw, 20vw"
                          style={{ objectFit: "cover" }}
                        />
                      ) : (
                        <div className="home-flash-placeholder" />
                      )}
                    </Link>
                  </div>
                  <div className="home-flash-card__body">
                    <Link href={`/product/${product.slug}`} className="home-flash-title">
                      {product.name}
                    </Link>
                    <div className="home-flash-prices">
                      {product.compareAtPriceMin &&
                      product.compareAtPriceMin > (product.priceMin ?? 0n) ? (
                        <span className="home-price-old">
                          {formatCurrency(product.compareAtPriceMin)}
                        </span>
                      ) : null}
                      <span className="home-price-sale">
                        {formatCurrency(product.priceMin)}
                      </span>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        </div>
      </section>

      {/* Trending + tabs */}
      <section className="home-section">
        <div className="container-shell">
          <h2 className="home-display home-section-title home-section-title--center">
            Thời Trang Hè Trend
          </h2>
          <div className="home-tabs" role="tablist">
            {tabItems.map((tab) => {
              const active =
                tab.slug === trendSlug ||
                (trendSlug === "all" && tab.slug === "all");
              const href =
                tab.slug === "all" ? "/" : `/?trend=${encodeURIComponent(tab.slug)}`;
              return (
                <Link
                  key={tab.slug}
                  href={href}
                  className={`home-tab ${active ? "home-tab--active" : ""}`}
                  scroll={false}
                >
                  {tab.label}
                </Link>
              );
            })}
          </div>
          <div className="home-trend-grid">
            {trendingProducts.map((product) => (
              <ProductCard key={product.id.toString()} product={product} />
            ))}
          </div>
        </div>
      </section>

      {/* Services */}
      <section className="home-services">
        <div className="container-shell home-services__inner">
          <div className="home-service">
            <Truck className="home-service__icon" size={28} strokeWidth={1.25} />
            <div>
              <p className="home-service__title">Miễn phí vận chuyển</p>
              <p className="home-service__desc">Cho đơn từ 500.000đ</p>
            </div>
          </div>
          <div className="home-service">
            <Package className="home-service__icon" size={28} strokeWidth={1.25} />
            <div>
              <p className="home-service__title">Đổi trả dễ dàng</p>
              <p className="home-service__desc">Trong vòng 7 ngày</p>
            </div>
          </div>
          <div className="home-service">
            <Sparkles className="home-service__icon" size={28} strokeWidth={1.25} />
            <div>
              <p className="home-service__title">Hỗ trợ 24/7</p>
              <p className="home-service__desc">Luôn sẵn sàng tư vấn</p>
            </div>
          </div>
        </div>
      </section>

      {/* Promo BST */}
      <section className="home-section">
        <div className="container-shell">
          <div className="home-promo">
            <div className="home-promo__visual">
              <div className="home-promo__stack">
                <Image
                  src={
                    imageUrl(data.newestProducts[0]?.images[0]?.path) ??
                    "https://images.unsplash.com/photo-1509631179647-0177331693ae?auto=format&fit=crop&w=700&q=80"
                  }
                  alt=""
                  fill
                  sizes="(max-width: 768px) 50vw, 35vw"
                  className="home-promo__img home-promo__img--back"
                  style={{ objectFit: "cover" }}
                />
                <Image
                  src={
                    imageUrl(data.newestProducts[1]?.images[0]?.path) ??
                    "https://images.unsplash.com/photo-1496747611176-843222e1e57c?auto=format&fit=crop&w=700&q=80"
                  }
                  alt=""
                  fill
                  sizes="(max-width: 768px) 50vw, 35vw"
                  className="home-promo__img home-promo__img--front"
                  style={{ objectFit: "cover" }}
                />
              </div>
            </div>
            <div className="home-promo__copy">
              <p className="home-kicker">BST Mùa Hè</p>
              <h2 className="home-display home-promo__title">
                ĐẬM CHẤT
                <br />
                RIÊNG CỦA BẠN
              </h2>
              <Link href="/shop" className="home-text-link">
                Xem ngay
                <ArrowRight size={16} />
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Two product rows — dùng dữ liệu thật */}
      <section className="home-section home-section--tight">
        <div className="container-shell">
          <div className="home-row-head">
            <div>
              <h2 className="home-display home-section-title">Váy quyến rũ</h2>
              <p className="home-row-desc">
                Những mẫu váy được chọn lọc từ bộ sưu tập hiện có trên cửa hàng.
              </p>
            </div>
            <Link href="/shop" className="home-link-all">
              Xem tất cả
              <ArrowRight size={16} />
            </Link>
          </div>
          <div className="home-flash-track">
            {data.featuredProducts.slice(0, 6).map((product) => (
              <div key={product.id.toString()} className="home-flash-card home-flash-card--compact">
                <ProductCard product={product} />
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="home-section home-section--tight">
        <div className="container-shell">
          <div className="home-row-head">
            <div>
              <h2 className="home-display home-section-title">Thời trang nữ</h2>
              <p className="home-row-desc">Phong cách tối giản, hiện đại cho mọi dịp.</p>
            </div>
            <Link href="/shop" className="home-link-all">
              Xem tất cả
              <ArrowRight size={16} />
            </Link>
          </div>
          <div className="home-flash-track">
            {data.newestProducts.map((product) => (
              <div key={product.id.toString()} className="home-flash-card home-flash-card--compact">
                <ProductCard product={product} />
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Testimonials */}
      <section className="home-section">
        <div className="container-shell">
          <h2 className="home-display home-section-title home-section-title--center">
            Khách hàng đánh giá
          </h2>
          <div className="home-testimonials">
            <figure className="home-quote">
              <div className="home-quote__author">
                <div className="home-quote__avatar">PT</div>
                <div className="home-quote__info">
                  <span className="home-quote__name">Phạm Thanh</span>
                  <span className="home-quote__location">TP. Hồ Chí Minh</span>
                </div>
                <div className="home-stars" aria-hidden>★★★★★</div>
              </div>
              <blockquote>
                Sản phẩm đúng mô tả, giao hàng nhanh. Tôi rất hài lòng với chất liệu và form dáng.
              </blockquote>
              <figcaption>
                <span className="home-quote__verified">
                  <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
                    <polyline points="20 6 9 17 4 12" />
                  </svg>
                  Đã xác nhận mua hàng
                </span>
                <Link href="/stories" className="home-text-link home-text-link--small">
                  Xem thêm
                </Link>
              </figcaption>
            </figure>

            <figure className="home-quote">
              <div className="home-quote__author">
                <div className="home-quote__avatar">NL</div>
                <div className="home-quote__info">
                  <span className="home-quote__name">Nguyễn Linh</span>
                  <span className="home-quote__location">Hà Nội</span>
                </div>
                <div className="home-stars" aria-hidden>★★★★★</div>
              </div>
              <blockquote>
                Đội ngũ tư vấn nhiệt tình, đổi size trong ngày. Sẽ quay lại mua thêm.
              </blockquote>
              <figcaption>
                <span className="home-quote__verified">
                  <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
                    <polyline points="20 6 9 17 4 12" />
                  </svg>
                  Đã xác nhận mua hàng
                </span>
                <Link href="/stories" className="home-text-link home-text-link--small">
                  Xem thêm
                </Link>
              </figcaption>
            </figure>
          </div>
        </div>
      </section>

      {/* News */}
      {data.posts.length > 0 ? (
      <section className="home-section home-section--news">
        <div className="container-shell">
          <h2 className="home-display home-section-title home-section-title--center">
            Tin tức thời trang
          </h2>
          <div className="home-news-grid">
            {data.posts.slice(0, 2).map((post) => {
              const d = getStoryCardDisplay(post);
              return (
              <article key={post.id.toString()} className="home-news-card">
                <Link href={`/stories/${post.slug}`} className="home-news-card__media">
                  <Image
                    src={d.image}
                    alt={post.title}
                    fill
                    sizes="(max-width: 768px) 100vw, 50vw"
                    style={{ objectFit: "cover" }}
                  />
                </Link>
                <div className="home-news-card__body">
                  <h3 className="home-news-card__title">
                    <Link href={`/stories/${post.slug}`}>{post.title}</Link>
                  </h3>
                  <p className="home-news-card__excerpt">{excerpt(post.body, 140)}</p>
                  <Link href={`/stories/${post.slug}`} className="home-text-link">
                    Xem thêm
                    <ArrowRight size={14} />
                  </Link>
                </div>
              </article>
              );
            })}
          </div>
        </div>
      </section>
      ) : null}

      {/* Instagram placeholder */}
      <section className="home-section home-insta">
        <div className="container-shell">
          <h2 className="home-display home-section-title home-section-title--center">
            Instagram
          </h2>
          <p className="home-insta__hint">Theo dõi @trendluxe để cập nhật mùa mới</p>
          <div className="home-insta__grid">
            {Array.from({ length: 6 }).map((_, i) => (
              <div key={i} className="home-insta__cell" />
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
