import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { AdminCategoryForm } from "@/components/admin/admin-category-form";

type Category = { id: bigint; name: string; slug: string; description: string | null; parentId: bigint | null; sortOrder: number; isActive: boolean };

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const cat = await prisma.category.findUnique({
    where: { id: BigInt(id) },
    select: { name: true },
  });
  return { title: cat ? `Sửa: ${cat.name} — Lumi Admin` : "Sửa danh mục — Lumi Admin" };
}

export default async function EditCategoryPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const categoryId = BigInt(id);

  const [category, allCategories] = await Promise.all([
    prisma.category.findUnique({ where: { id: categoryId } }),
    prisma.category.findMany({
      orderBy: [{ sortOrder: "asc" }, { name: "asc" }],
    }),
  ]);

  if (!category) notFound();

  return (
    <div className="grid gap-6">
      <section>
        <span className="marketing-text">Catalog</span>
        <h1 className="section-title">Sửa danh mục</h1>
      </section>

      <AdminCategoryForm
        category={category as unknown as Category}
        categories={allCategories as unknown as Category[]}
      />
    </div>
  );
}
