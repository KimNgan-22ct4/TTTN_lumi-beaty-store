"use client";

import { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { Search } from "lucide-react";

type Category = { id: bigint; name: string; parentId: bigint | null };
type ProductImage = { isPrimary: boolean; path: string };

type ProductRow = {
  id: bigint;
  name: string;
  slug: string;
  sku: string | null;
  type: string;
  status: string;
  stockStatus: string;
  priceMin: bigint | null;
  primaryCategory: { name: string } | null;
  images: ProductImage[];
};

type Props = {
  initialProducts: ProductRow[];
  totalCount: number;
  categories: Category[];
};

export function AdminProductListClient({
  initialProducts,
  totalCount,
  categories,
}: Props) {
  const [query, setQuery] = useState("");
  const [status, setStatus] = useState("");
  const [categoryId, setCategoryId] = useState("");
  const [filtered, setFiltered] = useState<ProductRow[]>(initialProducts);

  function applyFilters(products: ProductRow[]) {
    let result = [...products];
    if (query) {
      const q = query.toLowerCase();
      result = result.filter(
        (p) =>
          p.name.toLowerCase().includes(q) ||
          p.slug.toLowerCase().includes(q) ||
          (p.sku ?? "").toLowerCase().includes(q),
      );
    }
    if (status) {
      result = result.filter((p) => p.status === status);
    }
    if (categoryId) {
      // Client-side filter — just match by primaryCategory name
      result = result.filter(
        (p) => p.primaryCategory?.name === categories.find((c) => c.id.toString() === categoryId)?.name,
      );
    }
    setFiltered(result);
  }

  function handleSearch(e: React.ChangeEvent<HTMLInputElement>) {
    setQuery(e.target.value);
    applyFilters(initialProducts);
  }

  const PAGE_SIZE = 10;
  const [page, setPage] = useState(1);
  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const paged = filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

  function handleFilterChange(newStatus: string, newCategoryId: string) {
    setStatus(newStatus);
    setCategoryId(newCategoryId);
    setPage(1);
    applyFilters(initialProducts);
  }

  return (
    <div className="grid gap-4">
      {/* Filters */}
      <div className="admin-list-filters">
        <div className="admin-list-filters__search">
          <Search size={15} />
          <input
            type="search"
            placeholder="Tìm tên, slug, SKU…"
            value={query}
            onChange={handleSearch}
            className="form-input"
          />
        </div>
        <select
          className="form-input"
          value={status}
          onChange={(e) => handleFilterChange(e.target.value, categoryId)}
        >
          <option value="">Tất cả trạng thái</option>
          <option value="published">Xuất bản</option>
          <option value="pending">Chờ duyệt</option>
          <option value="draft">Nháp</option>
        </select>
        <select
          className="form-input"
          value={categoryId}
          onChange={(e) => handleFilterChange(status, e.target.value)}
        >
          <option value="">Tất cả danh mục</option>
          {categories.map((cat) => (
            <option key={cat.id.toString()} value={cat.id.toString()}>
              {cat.name}
            </option>
          ))}
        </select>
        <span className="admin-list-count">
          {filtered.length} / {totalCount} sản phẩm
        </span>
      </div>

      {/* Table */}
      <div className="panel overflow-hidden">
        <table className="admin-table">
          <thead>
            <tr>
              <th style={{ width: 64 }}>Hình</th>
              <th>Tên</th>
              <th>Danh mục</th>
              <th>Giá</th>
              <th>Kho</th>
              <th>Trạng thái</th>
            </tr>
          </thead>
          <tbody>
            {paged.map((product) => (
              <tr key={product.id.toString()}>
                <td>
                  <Link href={`/admin/products/${product.id}`}>
                    <div className="admin-product-thumb" style={{ position: "relative" }}>
                      {product.images[0] ? (
                        <Image
                          src={product.images[0].path}
                          alt={product.name}
                          fill
                          sizes="60px"
                          style={{ objectFit: "cover" }}
                        />
                      ) : (
                        <div className="admin-product-thumb__empty" />
                      )}
                    </div>
                  </Link>
                </td>
                <td>
                  <Link
                    href={`/admin/products/${product.id}`}
                    className="admin-product-name"
                  >
                    {product.name}
                  </Link>
                  <div className="admin-product-slug">{product.slug}</div>
                </td>
                <td>{product.primaryCategory?.name ?? <span className="text-zinc-400">—</span>}</td>
                <td className="whitespace-nowrap">
                  {product.priceMin != null
                    ? new Intl.NumberFormat("vi-VN", { style: "currency", currency: "VND" }).format(Number(product.priceMin))
                    : "—"}
                </td>
                <td>
                  <span className={`badge ${product.stockStatus === "outofstock" ? "badge--red" : product.stockStatus === "onbackorder" ? "badge--yellow" : "badge--green"}`}>
                    {product.stockStatus === "outofstock"
                      ? "Hết"
                      : product.stockStatus === "onbackorder"
                        ? "Backorder"
                        : "Còn"}
                  </span>
                </td>
                <td>
                  <span className={`badge ${product.status === "published" ? "badge--green" : "badge--gray"}`}>
                    {product.status === "published"
                      ? "Xuất bản"
                      : product.status === "pending"
                        ? "Chờ duyệt"
                        : "Nháp"}
                  </span>
                </td>
              </tr>
            ))}
            {paged.length === 0 && (
              <tr>
                <td colSpan={6} className="text-center py-12 text-zinc-400">
                  Không tìm thấy sản phẩm nào.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="admin-pagination">
          <span className="admin-pagination__info">
            Trang {page} / {totalPages}
          </span>
          <div className="admin-pagination__btns">
            <button
              className="btn-secondary"
              disabled={page <= 1}
              onClick={() => setPage((p) => Math.max(1, p - 1))}
            >
              ← Trước
            </button>
            <button
              className="btn-secondary"
              disabled={page >= totalPages}
              onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
            >
              Sau →
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
