import Link from "next/link";
import { WishlistPageClient } from "@/components/wishlist-page-client";
import { getWishlistData } from "@/lib/store";

export const metadata = { title: "Yêu thích — Nike Performance Store" };

export default async function WishlistPage() {
  const wishlist = await getWishlistData();

  return (
    <div className="container-shell grid gap-6 px-0 py-6 md:gap-8 md:py-10">
      <section className="grid gap-3">
        <span className="marketing-text">Saved list</span>
        <h1 className="section-title">Wishlist</h1>
      </section>

      <WishlistPageClient
        items={
          wishlist?.items.map((item) => ({
            id: item.id,
            product: {
              slug: item.product.slug,
              name: item.product.name,
              priceMin: item.product.priceMin,
              primaryCategory: item.product.primaryCategory,
              images: item.product.images,
              variants: item.product.variants,
            },
            variant: item.variant ? { id: item.variant.id } : null,
            addedPrice: item.addedPrice,
          })) ?? []
        }
      />
    </div>
  );
}
