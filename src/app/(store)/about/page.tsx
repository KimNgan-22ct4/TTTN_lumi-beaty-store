import Link from "next/link";
import {
  Banknote,
  CreditCard,
  Heart,
  LayoutGrid,
  Search,
  Truck,
  User2,
} from "lucide-react";

export const metadata = {
  title: "Giới thiệu — Nike Performance Store",
  description: "Tìm hiểu về Nike Performance Store — thời trang thể thao chất lượng cao.",
};
export const dynamic = "force-dynamic";
import { ProductCard } from "@/components/product-card";
import { getCurrentUser } from "@/lib/auth";
import { getHeaderCounts, getHomeData, getPageData } from "@/lib/store";
import { imageUrl } from "@/lib/utils";

const HERO_FALLBACK =
  "https://images.unsplash.com/photo-1571019614242-c5c5dee9f50b?auto=format&fit=crop&w=1600&q=82";

export default async function AboutPage() {
  const [page, home, counts, user] = await Promise.all([
    getPageData("about"),
    getHomeData(),
    getHeaderCounts(),
    getCurrentUser(),
  ]);

  const heroPath =
    home.heroProducts[1]?.images[0]?.path ??
    home.heroProducts[0]?.images[0]?.path;
  const heroImage = imageUrl(heroPath) ?? HERO_FALLBACK;

  const PROMO_FALLBACKS = [
    "https://images.unsplash.com/photo-1542291026-7eec264c27ff?auto=format&fit=crop&w=400&q=80",
    "https://images.unsplash.com/photo-1606107557195-0e29a4b5b4aa?auto=format&fit=crop&w=400&q=80",
    "https://images.unsplash.com/photo-1595950653106-6c9ebd614d3a?auto=format&fit=crop&w=400&q=80",
  ];
  const collageSources = [
    home.newestProducts[0],
    home.newestProducts[1],
    home.newestProducts[2],
    home.featuredProducts[0],
    home.featuredProducts[1],
  ].filter(Boolean);
  const promoTiles = [0, 1, 2].map((i) => {
    const p = collageSources[i];
    const fromDb = p ? imageUrl(p.images[0]?.path) : null;
    return {
      key: p?.id.toString() ?? `fb-${i}`,
      src: fromDb ?? PROMO_FALLBACKS[i]!,
    };
  });

  return (
    <div className="about-page">
      <header className="about-page__masthead">
        <h1 className="about-page__title">{page?.title ?? "Giới thiệu"}</h1>
        <nav className="about-page__crumb" aria-label="Breadcrumb">
          <Link href="/">Trang chủ</Link>
          <span aria-hidden> / </span>
          <span>Giới thiệu</span>
        </nav>
      </header>

      <section className="about-page__hero">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={heroImage} alt="" className="about-page__hero-img" />
      </section>

      <nav className="about-page__quick" aria-label="Lối tắt">
        <Link href="/shop" className="about-page__quick-item">
          <LayoutGrid size={22} strokeWidth={1.25} />
          <span>Sản phẩm</span>
        </Link>
        <Link href={user ? "/account" : "/login"} className="about-page__quick-item">
          <User2 size={22} strokeWidth={1.25} />
          <span>Tài khoản</span>
        </Link>
        <Link href="/search" className="about-page__quick-item">
          <Search size={22} strokeWidth={1.25} />
          <span>Tìm kiếm</span>
        </Link>
        <Link href="/wishlist" className="about-page__quick-item">
          <span className="about-page__quick-iconwrap">
            <Heart size={22} strokeWidth={1.25} />
            <span className="about-page__quick-count">{counts.wishlistCount}</span>
          </span>
          <span>Wishlist</span>
        </Link>
      </nav>

      <div className="container-shell about-page__container">
        <section className="about-page__intro">
          {page?.body ? (
            <div
              className="about-page__intro-html content-body"
              dangerouslySetInnerHTML={{ __html: page.body }}
            />
          ) : (
            <>
              <p>
                <strong>Nike</strong> là thương hiệu đồ thể thao toàn cầu, nổi tiếng với giày chạy,
                bóng rổ, training và phong cách sống năng động. Công ty được thành lập tại Mỹ
                (tiền thân Blue Ribbon Sports, 1964), đổi tên thành Nike vào 1971 — lấy cảm hứng
                từ nữ thần chiến thắng Hy Lạp Nikē. Slogan <em>Just Do It</em> và đường Swoosh
                là biểu tượng của sự kiên trì, tốc độ và đổi mới trong thi đấu cũng như tập luyện
                hằng ngày.
              </p>
              <p>
                Storefront này trưng bày sản phẩm thật từ hệ thống của bạn theo tinh thần retail
                thể thao: ưu tiên hiệu năng, thoải mái và trải nghiệm mua sắm rõ ràng — từ giày
                chạy, giày bóng rổ đến áo quần training và phụ kiện.
              </p>
            </>
          )}
        </section>

        <section className="about-page__services">
          <div className="about-page__service">
            <Truck className="about-page__service-icon" size={26} strokeWidth={1.25} />
            <p>Miễn phí vận chuyển cho đơn hàng từ 1.5tr</p>
          </div>
          <div className="about-page__service">
            <Banknote className="about-page__service-icon" size={26} strokeWidth={1.25} />
            <p>Trả góp lãi suất 0% lên tới 30 ngày</p>
          </div>
          <div className="about-page__service">
            <CreditCard className="about-page__service-icon" size={26} strokeWidth={1.25} />
            <p>Hỗ trợ nhiều phương thức thanh toán khác nhau</p>
          </div>
        </section>

        <section className="about-page__promo">
          <div className="about-page__promo-visual">
            <div className="about-page__promo-collage">
              {promoTiles.map((tile, i) => (
                <div
                  key={tile.key}
                  className={`about-page__promo-tile about-page__promo-tile--${i + 1}`}
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={tile.src} alt="" />
                </div>
              ))}
            </div>
          </div>
          <div className="about-page__promo-copy">
            <p className="about-page__promo-kicker">NIKE PERFORMANCE</p>
            <h2 className="about-page__promo-title">
              SẴN SÀNG
              <br />
              CHO MỌI
              <br />
              BUỔI TẬP
            </h2>
            <Link href="/shop" className="about-page__pill-btn">
              Mua ngay
            </Link>
          </div>
        </section>

        <section className="about-page__bestsellers">
          <p className="about-page__bestsellers-kicker">Nike Store</p>
          <div className="about-page__bestsellers-head">
            <h2 className="about-page__bestsellers-title">Sản phẩm bán chạy</h2>
            <Link href="/shop" className="about-page__pill-btn about-page__pill-btn--ghost">
              Xem ngay
            </Link>
          </div>
          <div className="about-page__product-grid">
            {home.featuredProducts.slice(0, 4).map((product) => (
              <ProductCard key={product.id.toString()} product={product} />
            ))}
          </div>
        </section>

        <section className="about-page__instagram">
          <h2 className="about-page__instagram-title">@instagram</h2>
          <p className="about-page__instagram-hint">
            Theo dõi để xem lookbook và drop mới
          </p>
          <div className="about-page__instagram-grid">
            {Array.from({ length: 6 }).map((_, i) => (
              <div key={i} className="about-page__instagram-cell" />
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}
