import Link from "next/link";
import { prisma } from "@/lib/prisma";


export const metadata = { title: "Danh mục — Admin | Lumi Beauty" };
export default async function AdminCategoriesPage() {
  const categories = await prisma.category.findMany({
    orderBy: [{ sortOrder: "asc" }, { name: "asc" }],
  });

  return (
    <div className="grid gap-6">
      <section className="flex items-end justify-between gap-4">
        <div>
          <span className="marketing-text">Catalog</span>
          <h1 className="section-title">Danh mục</h1>
        </div>
        <Link href="/admin/categories/new" className="btn-primary">
          + Danh mục mới
        </Link>
      </section>

      <div className="panel overflow-hidden">
        <table className="admin-table">
          <thead>
            <tr>
              <th>Thứ tự</th>
              <th>Tên</th>
              <th>Slug</th>
              <th>Danh mục cha</th>
              <th>Trạng thái</th>
            </tr>
          </thead>
          <tbody>
            {categories.map((cat) => {
              const parent = cat.parentId
                ? categories.find((c) => c.id.toString() === cat.parentId?.toString())
                : null;
              return (
                <tr key={cat.id.toString()}>
                  <td className="text-center text-zinc-400">{cat.sortOrder}</td>
                  <td>
                    <Link
                      href={`/admin/categories/${cat.id}`}
                      className="admin-product-name"
                    >
                      {cat.name}
                    </Link>
                  </td>
                  <td className="text-zinc-400 font-mono text-xs">{cat.slug}</td>
                  <td className="text-zinc-400">{parent?.name ?? "—"}</td>
                  <td>
                    <span className={`badge ${cat.isActive ? "badge--green" : "badge--gray"}`}>
                      {cat.isActive ? "Hoạt động" : "Tắt"}
                    </span>
                  </td>
                </tr>
              );
            })}
            {categories.length === 0 && (
              <tr>
                <td colSpan={5} className="text-center py-12 text-zinc-400">
                  Chưa có danh mục nào.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
