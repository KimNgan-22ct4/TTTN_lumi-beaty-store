import Link from "next/link";
import { Suspense } from "react";
import { ProductCard } from "@/components/product-card";
import { SearchBar } from "@/components/search-bar";
import { getCatalogData } from "@/lib/store";

export const dynamic = "force-dynamic";

export const metadata = { title: "Tìm kiếm — Nike Performance Store" };

function firstStr(v: string | string[] | undefined) {
  return Array.isArray(v) ? v[0] : v;
}

export default async function SearchPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const params = await searchParams;
  const q = typeof firstStr(params.q) === "string" ? firstStr(params.q) : undefined;
  const sort = "default";
  const page = 1;

  const data = await getCatalogData({ query: q, page, sort });
  const hasQuery = q && q.trim().length > 0;

  const start = data.total === 0 ? 0 : 1;
  const end = data.products.length;

  return (
    <div className="shop-page shop-page--plp">
      <header className="shop-page__masthead shop-page__masthead--plp">
        <h1 className="shop-page__title shop-page__title--plp">
          {hasQuery ? `Kết quả: “${q}”` : "Tìm kiếm"}
        </h1>
        <nav className="shop-page__crumb" aria-label="Breadcrumb">
          <Link href="/">Trang chủ</Link>
          <span aria-hidden> / </span>
          <span>Tìm kiếm</span>
        </nav>
      </header>

      <div className="search-page__bar-wrap container-shell">
        <Suspense>
          <SearchBar
            defaultValue={q}
            placeholder="Tìm sản phẩm, công nghệ Nike, phong cách…"
            size="large"
          />
        </Suspense>
      </div>

      <div className="shop-page__plp-layout container-shell">
        <div className="shop-page__plp-main-wrap">
          {hasQuery ? (
            <>
              <div className="shop-plp-toolbar">
                <p className="shop-plp-toolbar__range">
                  {data.total > 0 ? (
                    <>
                      Tìm thấy <strong>{data.total}</strong> sản phẩm cho{" "}
                      <strong>“{q}”</strong>
                    </>
                  ) : (
                    <>
                      Không tìm thấy kết quả cho <strong>“{q}”</strong>
                    </>
                  )}
                </p>
              </div>

              {data.products.length ? (
                <>
                  <section className={`product-grid shop-plp-grid shop-plp-grid--cols-4`}>
                    {data.products.map((product) => (
                      <ProductCard
                        key={product.id.toString()}
                        product={product}
                        variant="catalog"
                      />
                    ))}
                  </section>

                  <div className="shop-plp-load">
                    <p className="shop-plp-load__text">
                      Hiển thị <strong>{start}–{end}</strong> trong{" "}
                      <strong>{data.total}</strong> sản phẩm
                    </p>
                    <div className="shop-plp-progress">
                      <span style={{ width: "100%" }} />
                    </div>
                  </div>
                </>
              ) : (
                <section className="search-page__empty">
                  <div className="search-page__empty-icon" aria-hidden>🔍</div>
                  <h2 className="search-page__empty-title">
                    Không tìm thấy sản phẩm phù hợp
                  </h2>
                  <p className="search-page__empty-sub">
                    Thử từ khóa khác, hoặc duyệt danh mục sản phẩm của chúng tôi.
                  </p>
                  <div className="search-page__empty-links">
                    <Link href="/shop" className="btn-primary">
                      Xem tất cả sản phẩm
                    </Link>
                    <Link href="/" className="btn-secondary">
                      Về trang chủ
                    </Link>
                  </div>
                </section>
              )}
            </>
          ) : (
            <section className="search-page__suggestions">
              <h2 className="search-page__suggestions-title">Gợi ý tìm kiếm</h2>
              <div className="search-page__suggestion-tags">
                {["Nike Air Max", "Nike Dri-FIT", "Air Jordan", "Nike React", "Giày chạy bộ", "Áo thể thao", "Nike Flywire", "Phụ kiện Nike"].map((tag) => (
                  <Link
                    key={tag}
                    href={`/search?q=${encodeURIComponent(tag)}`}
                    className="search-page__suggestion-tag"
                  >
                    {tag}
                  </Link>
                ))}
              </div>

              {data.products.length > 0 && (
                <>
                  <h2 className="search-page__suggestions-title" style={{ marginTop: "2.5rem" }}>
                    Sản phẩm nổi bật
                  </h2>
                  <section className="product-grid shop-plp-grid shop-plp-grid--cols-4">
                    {data.products.slice(0, 8).map((product) => (
                      <ProductCard
                        key={product.id.toString()}
                        product={product}
                        variant="catalog"
                      />
                    ))}
                  </section>
                  <div style={{ marginTop: "1.5rem", textAlign: "center" }}>
                    <Link href="/shop" className="btn-secondary">
                      Xem tất cả sản phẩm →
                    </Link>
                  </div>
                </>
              )}
            </section>
          )}
        </div>
      </div>
    </div>
  );
}
