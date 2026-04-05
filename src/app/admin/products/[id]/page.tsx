import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { AdminProductForm } from "@/components/admin-product-form";
import { AdminProductImages } from "@/components/admin-product-images";

type Category = { id: bigint; name: string; parentId: bigint | null };

type ProductImage = {
  id: bigint;
  path: string;
  alt: string | null;
  isPrimary: boolean;
  sortOrder: number;
};

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const product = await prisma.product.findUnique({
    where: { id: BigInt(id) },
    select: { name: true },
  });
  return { title: product ? `Sửa: ${product.name} — Nike Admin` : "Sửa sản phẩm — Nike Admin" };
}

export default async function EditProductPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const productId = BigInt(id);

  const [product, categories] = await Promise.all([
    prisma.product.findUnique({
      where: { id: productId },
      include: {
        images: { orderBy: [{ isPrimary: "desc" }, { sortOrder: "asc" }] },
        variants: { orderBy: { id: "asc" } },
        categoryRelations: { select: { categoryId: true } },
      },
    }),
    prisma.category.findMany({
      where: { isActive: true },
      orderBy: [{ sortOrder: "asc" }, { name: "asc" }],
      select: { id: true, name: true, parentId: true },
    }),
  ]);

  if (!product) notFound();

  const selectedCategoryId = product.categoryRelations[0]?.categoryId.toString() ?? "";

  // Parse meta JSON for colors/sizes
  const meta = (product.meta ?? {}) as Record<string, unknown>;
  const colors = Array.isArray(meta.colors) ? (meta.colors as string[]) : [];
  const sizes = Array.isArray(meta.sizes) ? (meta.sizes as string[]) : [];

  return (
    <div className="grid gap-6">
      <section>
        <span className="marketing-text">Catalog</span>
        <h1 className="section-title">Sửa sản phẩm</h1>
      </section>

      <AdminProductForm
        product={product as unknown as Parameters<typeof AdminProductForm>[0]["product"]}
        categories={categories as unknown as Category[]}
        selectedCategoryId={selectedCategoryId}
        colors={colors}
        sizes={sizes}
      />
      {/* Image upload handled inside AdminProductForm when product.id is available */}
    </div>
  );
}
