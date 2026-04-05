import Link from "next/link";
import { Menu } from "lucide-react";
import { FooterNewsletter } from "@/components/footer-newsletter";
import { Logo } from "@/components/logo";
import { SocialFollow } from "@/components/social-follow";
import { HeaderIcons } from "@/components/header-icons";
import { getCurrentUser } from "@/lib/auth";
import { getCartData, getHeaderCounts, getNavCategoryTree } from "@/lib/store";

export async function StoreShell({
  children,
}: {
  children: React.ReactNode;
}) {
  const [categoryTree, counts, user, cart] = await Promise.all([
    getNavCategoryTree(),
    getHeaderCounts(),
    getCurrentUser(),
    getCartData(),
  ]);
  // Compute once on server to avoid hydration mismatch
  const copyrightYear = new Date().getFullYear();

  const restNav = [
    { href: "/about", label: "Giới thiệu" },
    { href: "/stories", label: "Tin tức" },
    { href: "/contact", label: "Liên hệ" },
  ];

  return (
    <div className="store-page">
      <div className="promo-bar">
        Miễn phí vận chuyển cho đơn hàng từ 500K • Hàng mới về mỗi tuần
      </div>

      <header className="store-header">
        <div className="container-shell">
          <div className="header-top header-top--grid">
            <div className="header-cell header-cell--start">
              <div className="header-mobile-menu lg:hidden">
                <button className="header-icon-btn" type="button" aria-label="Menu">
                  <Menu size={20} />
                </button>
              </div>
              <Link href="/" className="header-home-link lg:hidden">
                Trang chủ
              </Link>

              <nav
                className="header-nav hidden lg:flex items-center gap-7"
                aria-label="Điều hướng chính"
              >
                <Link href="/">Trang chủ</Link>
                <div className="mega-menu">
                  <Link href="/shop" className="mega-menu__trigger">
                    Sản phẩm
                  </Link>
                  <div
                    className="mega-menu-panel mega-menu-panel--categories"
                    role="menu"
                    aria-label="Danh mục sản phẩm"
                  >
                    <div className="mega-menu-panel__head">
                      <Link href="/shop" className="mega-menu-panel__all">
                        Tất cả sản phẩm
                      </Link>
                    </div>
                    <div className="mega-menu-cols">
                      {categoryTree.map((cat) => (
                        <div key={cat.id.toString()} className="mega-menu-col">
                          <Link
                            href={`/shop?category=${cat.slug}`}
                            className="mega-menu-col__title"
                          >
                            {cat.name}
                          </Link>
                          {cat.children.length ? (
                            <ul className="mega-menu-col__list">
                              {cat.children.map((ch) => (
                                <li key={ch.id.toString()}>
                                  <Link href={`/shop?category=${ch.slug}`}>{ch.name}</Link>
                                </li>
                              ))}
                            </ul>
                          ) : null}
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
                {restNav.map((link) => (
                  <Link key={link.href} href={link.href}>
                    {link.label}
                  </Link>
                ))}
              </nav>
            </div>

            <div className="header-logo header-cell--center">
              <Logo />
            </div>

            <div className="header-icons header-cell--end">
              <HeaderIcons
                cartCount={counts.cartCount}
                wishlistCount={counts.wishlistCount}
                userLoggedIn={Boolean(user)}
                cartItems={cart?.items ?? []}
                cartSubTotal={cart?.subTotal ?? 0n}
              />
            </div>
          </div>
        </div>
      </header>

      <main>{children}</main>

      <footer className="footer-shell">
        <div className="container-shell px-4 md:px-0">
          <div className="footer-inner">
            <div className="footer-grid">
              <div>
                <div className="mb-4 hidden lg:block">
                  <Logo compact />
                </div>
                <h4 className="footer-heading">Bản tin mới nhất</h4>
                <p className="footer-newsletter__lead">
                  Đăng ký để nhận ưu đãi độc quyền, tin tức sản phẩm và lời khuyên training từ Nike
                  Performance Store.
                </p>
                <FooterNewsletter />
                <SocialFollow />
              </div>

              <div>
                <h4 className="footer-heading">Danh mục</h4>
                <div className="footer-links">
                  <Link href="/about">Giới thiệu</Link>
                  <Link href="/contact">Liên hệ</Link>
                  <Link href="/shop">Sản phẩm</Link>
                  <Link href="/stories">Tin tức</Link>
                  <Link href="/account">Tài khoản</Link>
                </div>
              </div>

              <div>
                <h4 className="footer-heading">Liên kết</h4>
                <div className="footer-links">
                  <Link href="/about">Câu chuyện thương hiệu</Link>
                  <Link href="/shop">Ưu đãi &amp; membership</Link>
                  <Link href="/stories">Blog</Link>
                  <Link href="/search">Tìm kiếm</Link>
                  <Link href="/wishlist">Wishlist</Link>
                </div>
              </div>

              <div>
                <h4 className="footer-heading">Hỗ trợ</h4>
                <div className="footer-links">
                  <Link href="/contact">Câu hỏi thường gặp</Link>
                  <Link href="/contact">Vận chuyển</Link>
                  <Link href="/contact">Đổi trả</Link>
                  <Link href="/contact">Hướng dẫn chọn size</Link>
                  <Link href="/contact">Bảo quản sản phẩm</Link>
                </div>
              </div>
            </div>

            <div className="footer-bottom">
              <p className="footer-copyright">
                © {copyrightYear} Nike Performance Store. Thiết kế theo
                phong cách Nike.
              </p>
              <div className="footer-links footer-links--inline">
                <Link href="/contact">Chính sách bảo mật</Link>
                <Link href="/contact">Điều khoản sử dụng</Link>
              </div>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}
