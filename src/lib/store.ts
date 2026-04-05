import type {
  Address,
  Banner,
  Cart,
  CartItem,
  Category,
  CategoryProduct,
  Order,
  OrderItem,
  Page,
  Post,
  Prisma,
  Product,
  ProductImage,
  ProductTag,
  ProductVariant,
  Tag,
  User,
  Wishlist,
  WishlistItem,
} from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { getAuthContext } from "@/lib/auth";

type NavCategory = Category & {
  _count: {
    products: number;
  };
};

type StorefrontProduct = Product & {
  images: ProductImage[];
  primaryCategory: Category | null;
  variants: ProductVariant[];
};

type ProductDetail = Product & {
  images: ProductImage[];
  primaryCategory: Category | null;
  variants: ProductVariant[];
  tagRelations: Array<ProductTag & { tag: Tag }>;
  categoryRelations: Array<CategoryProduct & { category: Category }>;
};

type CartView = Cart & {
  items: Array<
    CartItem & {
      product: Product & {
        images: ProductImage[];
        primaryCategory: Category | null;
      };
      variant: ProductVariant | null;
    }
  >;
};

type WishlistView = Wishlist & {
  items: Array<
    WishlistItem & {
      product: Product & {
        images: ProductImage[];
        primaryCategory: Category | null;
        variants: ProductVariant[];
      };
      variant: ProductVariant | null;
    }
  >;
};

type DashboardProduct = Product & {
  primaryCategory: Category | null;
};

const publishedWhere: Prisma.ProductWhereInput = {
  isActive: true,
  status: {
    in: ["published", "publish", "active"],
  },
};

export async function getNavigationData(): Promise<{
  categories: NavCategory[];
  stats: number;
}> {
  const [categories, stats] = await Promise.all([
    prisma.category.findMany({
      where: { isActive: true, parentId: null },
      orderBy: [{ sortOrder: "asc" }, { id: "asc" }],
      include: {
        _count: {
          select: { products: true },
        },
      },
      take: 8,
    }),
    prisma.product.count({ where: publishedWhere }),
  ]);

  return { categories, stats };
}

export type NavCategoryNode = Category & {
  children: Category[];
};

/** Cây danh mục gốc + con — dùng cho mega menu « Sản phẩm » */
export async function getNavCategoryTree(): Promise<NavCategoryNode[]> {
  return prisma.category.findMany({
    where: { isActive: true, parentId: null },
    orderBy: [{ sortOrder: "asc" }, { id: "asc" }],
    include: {
      children: {
        where: { isActive: true },
        orderBy: [{ sortOrder: "asc" }, { id: "asc" }],
      },
    },
  });
}

function catalogOrderBy(
  sort: string | undefined,
): Prisma.ProductOrderByWithRelationInput[] {
  switch (sort) {
    case "price_asc":
      return [{ priceMin: "asc" }];
    case "price_desc":
      return [{ priceMin: "desc" }];
    case "featured":
      return [{ isFeatured: "desc" }, { publishedAt: "desc" }];
    case "default":
    case "newest":
    default:
      return [{ publishedAt: "desc" }];
  }
}

function sanitizeFacetToken(raw: string) {
  return raw.trim().slice(0, 48).replace(/[%_'"\0\\]/g, "");
}

/** Lọc product_id theo chuỗi xuất hiện trong JSON option_values (LIKE) — OR giữa các token */
async function productIdsMatchingFacetTokens(tokens: string[]): Promise<Set<bigint> | null> {
  const cleaned = [...new Set(tokens.map(sanitizeFacetToken).filter(Boolean))];
  if (!cleaned.length) return null;
  const union = new Set<bigint>();
  for (const t of cleaned) {
    const pattern = `%${t}%`;
    const rows = await prisma.$queryRaw<Array<{ id: bigint }>>`
      SELECT DISTINCT v.product_id AS id
      FROM product_variants v
      INNER JOIN products p ON p.id = v.product_id
      WHERE v.is_active = 1
        AND p.is_active = 1
        AND p.status IN ('published', 'publish', 'active')
        AND CAST(v.option_values AS CHAR(2000)) LIKE ${pattern}
      LIMIT 800
    `;
    for (const r of rows) union.add(r.id);
  }
  return union;
}

export type ShopPlpMetadata = {
  categoryTree: NavCategoryNode[];
  categoryCounts: Map<string, number>;
  priceBounds: { min: number; max: number };
  facetColors: Array<{ label: string; count: number }>;
  facetSizes: Array<{ label: string; count: number }>;
  popular: StorefrontProduct[];
};

export async function getShopPlpMetadata(): Promise<ShopPlpMetadata> {
  const [categoryTree, groupCounts, agg, popular, variants] = await Promise.all([
    getNavCategoryTree(),
    prisma.categoryProduct.groupBy({
      by: ["categoryId"],
      where: {
        product: {
          isActive: true,
          status: { in: ["published", "publish", "active"] },
        },
      },
      _count: { _all: true },
    }),
    prisma.product.aggregate({
      where: publishedWhere,
      _min: { priceMin: true },
      _max: { priceMax: true },
    }),
    prisma.product.findMany({
      where: publishedWhere,
      orderBy: [{ isFeatured: "desc" }, { publishedAt: "desc" }],
      take: 3,
      include: {
        images: { orderBy: [{ isPrimary: "desc" }, { sortOrder: "asc" }], take: 1 },
        primaryCategory: true,
        variants: {
          where: { isActive: true },
          orderBy: [{ isDefault: "desc" }, { id: "asc" }],
          take: 1,
        },
      },
    }),
    prisma.productVariant.findMany({
      where: {
        isActive: true,
        product: { is: publishedWhere },
      },
      select: { optionValues: true },
      take: 800,
    }),
  ]);

  const categoryCounts = new Map<string, number>();
  const idToSlug = new Map<string, string>();
  const allCats = await prisma.category.findMany({
    where: { isActive: true },
    select: { id: true, slug: true },
  });
  for (const c of allCats) {
    idToSlug.set(c.id.toString(), c.slug);
  }
  for (const row of groupCounts) {
    const slug = idToSlug.get(row.categoryId.toString());
    if (slug) categoryCounts.set(slug, row._count._all);
  }

  const minP = agg._min.priceMin != null ? Number(agg._min.priceMin) : 0;
  const maxP = agg._max.priceMax != null ? Number(agg._max.priceMax) : 0;
  const priceBounds = {
    min: minP,
    max: maxP > minP ? maxP : minP + 5_000_000,
  };

  const colorMap = new Map<string, number>();
  const sizeMap = new Map<string, number>();

  for (const v of variants) {
    const ov = v.optionValues;
    if (!ov || typeof ov !== "object") continue;
    for (const [k, val] of Object.entries(ov as Record<string, unknown>)) {
      const key = k.toLowerCase();
      const label = String(val).trim();
      if (!label) continue;
      if (key.includes("màu") || key.includes("color") || key.includes("colour")) {
        colorMap.set(label, (colorMap.get(label) ?? 0) + 1);
      }
      if (
        key.includes("size") ||
        key.includes("kích") ||
        key === "sz" ||
        /^size$/i.test(k)
      ) {
        sizeMap.set(label, (sizeMap.get(label) ?? 0) + 1);
      }
    }
  }

  const facetColors = [...colorMap.entries()]
    .sort((a, b) => b[1] - a[1])
    .slice(0, 10)
    .map(([label, count]) => ({ label, count }));
  const facetSizes = [...sizeMap.entries()]
    .sort((a, b) => b[1] - a[1])
    .slice(0, 8)
    .map(([label, count]) => ({ label, count }));

  return {
    categoryTree,
    categoryCounts,
    priceBounds,
    facetColors,
    facetSizes,
    popular,
  };
}

export async function getHomeData(): Promise<{
  heroProducts: StorefrontProduct[];
  featuredProducts: StorefrontProduct[];
  newestProducts: StorefrontProduct[];
  categories: Category[];
  posts: Post[];
  banners: Banner[];
}> {
  const [heroProducts, featuredProducts, newestProducts, categories, posts, banners] =
    await Promise.all([
      prisma.product.findMany({
        where: publishedWhere,
        include: {
          images: { orderBy: [{ isPrimary: "desc" }, { sortOrder: "asc" }], take: 1 },
          primaryCategory: true,
          variants: {
            where: { isActive: true },
            orderBy: [{ isDefault: "desc" }, { id: "asc" }],
            take: 1,
          },
        },
        orderBy: [{ isFeatured: "desc" }, { publishedAt: "desc" }],
        take: 3,
      }),
      prisma.product.findMany({
        where: publishedWhere,
        include: {
          images: { orderBy: [{ isPrimary: "desc" }, { sortOrder: "asc" }], take: 1 },
          primaryCategory: true,
          variants: {
            where: { isActive: true },
            orderBy: [{ isDefault: "desc" }, { id: "asc" }],
            take: 1,
          },
        },
        orderBy: [{ isFeatured: "desc" }, { id: "desc" }],
        take: 8,
      }),
      prisma.product.findMany({
        where: publishedWhere,
        include: {
          images: { orderBy: [{ isPrimary: "desc" }, { sortOrder: "asc" }], take: 1 },
          primaryCategory: true,
          variants: {
            where: { isActive: true },
            orderBy: [{ isDefault: "desc" }, { id: "asc" }],
            take: 1,
          },
        },
        orderBy: { publishedAt: "desc" },
        take: 4,
      }),
      prisma.category.findMany({
        where: { isActive: true, parentId: null },
        orderBy: [{ sortOrder: "asc" }, { id: "asc" }],
        take: 4,
      }),
      prisma.post.findMany({
        where: {
          status: { in: ["published", "publish", "active"] },
        },
        orderBy: { publishedAt: "desc" },
        take: 4,
      }),
      prisma.banner.findMany({
        where: {
          isActive: true,
          OR: [
            { startsAt: null },
            { startsAt: { lte: new Date() } },
          ],
          AND: [
            {
              OR: [
                { endsAt: null },
                { endsAt: { gte: new Date() } },
              ],
            },
          ],
        },
        orderBy: [{ sortOrder: "asc" }, { id: "asc" }],
      }),
    ]);

  return {
    heroProducts,
    featuredProducts,
    newestProducts,
    categories,
    posts,
    banners,
  };
}

/** Sản phẩm cho khối "Thời trang hè" — lọc theo slug danh mục hoặc tất cả */
export async function getTrendingProducts(
  categorySlug: string | undefined,
  take = 8,
): Promise<StorefrontProduct[]> {
  const where: Prisma.ProductWhereInput = { ...publishedWhere };
  if (categorySlug && categorySlug !== "all") {
    where.categoryRelations = {
      some: { category: { slug: categorySlug } },
    };
  }

  return prisma.product.findMany({
    where,
    include: {
      images: { orderBy: [{ isPrimary: "desc" }, { sortOrder: "asc" }], take: 1 },
      primaryCategory: true,
      variants: {
        where: { isActive: true },
        orderBy: [{ isDefault: "desc" }, { id: "asc" }],
        take: 1,
      },
    },
    orderBy: [{ isFeatured: "desc" }, { publishedAt: "desc" }],
    take,
  });
}

export async function getCatalogData(input: {
  categorySlug?: string;
  categorySlugs?: string[];
  tagSlug?: string;
  query?: string;
  page?: number;
  sort?: string;
  priceMin?: number;
  priceMax?: number;
  colorTokens?: string[];
  sizeTokens?: string[];
}): Promise<{
  products: StorefrontProduct[];
  total: number;
  currentPage: number;
  pageSize: number;
  categories: Category[];
  tags: Tag[];
  category: Category | null;
  tag: Tag | null;
}> {
  const page = input.page && input.page > 0 ? input.page : 1;
  const pageSize = 16;
  const where: Prisma.ProductWhereInput = { ...publishedWhere };

  if (input.query) {
    where.OR = [
      { name: { contains: input.query } },
      { description: { contains: input.query } },
      { excerpt: { contains: input.query } },
    ];
  }

  const slugList =
    input.categorySlugs && input.categorySlugs.length > 0
      ? input.categorySlugs
      : input.categorySlug
        ? [input.categorySlug]
        : [];

  if (slugList.length === 1) {
    where.categoryRelations = {
      some: { category: { slug: slugList[0] } },
    };
  } else if (slugList.length > 1) {
    where.categoryRelations = {
      some: { category: { slug: { in: slugList } } },
    };
  }

  if (input.tagSlug) {
    where.tagRelations = {
      some: { tag: { slug: input.tagSlug } },
    };
  }

  const priceParts: Prisma.ProductWhereInput[] = [];
  if (input.priceMin != null && Number.isFinite(input.priceMin)) {
    priceParts.push({ priceMin: { gte: BigInt(Math.max(0, Math.floor(input.priceMin))) } });
  }
  if (input.priceMax != null && Number.isFinite(input.priceMax)) {
    priceParts.push({ priceMin: { lte: BigInt(Math.max(0, Math.floor(input.priceMax))) } });
  }
  if (priceParts.length > 0) {
    where.AND = [...(Array.isArray(where.AND) ? where.AND : where.AND ? [where.AND] : []), ...priceParts];
  }

  const colorIds = await productIdsMatchingFacetTokens(input.colorTokens ?? []);
  const sizeIds = await productIdsMatchingFacetTokens(input.sizeTokens ?? []);

  let variantIdFilter: Set<bigint> | null = null;
  if (colorIds && sizeIds) {
    variantIdFilter = new Set([...colorIds].filter((id) => sizeIds!.has(id)));
  } else if (colorIds) {
    variantIdFilter = colorIds;
  } else if (sizeIds) {
    variantIdFilter = sizeIds;
  }

  const useVariantFilter =
    Boolean(input.colorTokens?.length) || Boolean(input.sizeTokens?.length);

  if (useVariantFilter) {
    if (!variantIdFilter || variantIdFilter.size === 0) {
      const [categories, tags] = await Promise.all([
        prisma.category.findMany({
          where: { isActive: true, parentId: null },
          orderBy: [{ sortOrder: "asc" }, { id: "asc" }],
        }),
        prisma.tag.findMany({ orderBy: { id: "desc" }, take: 10 }),
      ]);
      return {
        products: [],
        total: 0,
        currentPage: page,
        pageSize,
        categories,
        tags,
        category: null,
        tag: null,
      };
    }
    where.id = { in: [...variantIdFilter] };
  }

  const orderBy = catalogOrderBy(input.sort);

  const primarySlug = slugList[0] ?? input.categorySlug;

  const [products, total, categories, tags, category, tag] = await Promise.all([
    prisma.product.findMany({
      where,
      include: {
        images: { orderBy: [{ isPrimary: "desc" }, { sortOrder: "asc" }], take: 6 },
        primaryCategory: true,
        variants: {
          where: { isActive: true },
          orderBy: [{ isDefault: "desc" }, { id: "asc" }],
          take: 12,
        },
      },
      orderBy,
      skip: (page - 1) * pageSize,
      take: pageSize,
    }),
    prisma.product.count({ where }),
    prisma.category.findMany({
      where: { isActive: true, parentId: null },
      orderBy: [{ sortOrder: "asc" }, { id: "asc" }],
    }),
    prisma.tag.findMany({ orderBy: { id: "desc" }, take: 10 }),
    primarySlug
      ? prisma.category.findUnique({ where: { slug: primarySlug } })
      : Promise.resolve(null),
    input.tagSlug
      ? prisma.tag.findUnique({ where: { slug: input.tagSlug } })
      : Promise.resolve(null),
  ]);

  return {
    products,
    total,
    currentPage: page,
    pageSize,
    categories,
    tags,
    category,
    tag,
  };
}

export async function getProductData(
  slug: string,
): Promise<{
  product: ProductDetail;
  related: StorefrontProduct[];
} | null> {
  const product = await prisma.product.findUnique({
    where: { slug },
    include: {
      images: { orderBy: [{ isPrimary: "desc" }, { sortOrder: "asc" }] },
      primaryCategory: true,
      variants: { where: { isActive: true }, orderBy: [{ isDefault: "desc" }, { id: "asc" }] },
      tagRelations: { include: { tag: true } },
      categoryRelations: { include: { category: true } },
    },
  });

  if (!product || !product.isActive || !["published", "publish", "active"].includes(product.status)) {
    return null;
  }

  const related = await prisma.product.findMany({
    where: {
      ...publishedWhere,
      id: { not: product.id },
      primaryCategoryId: product.primaryCategoryId ?? undefined,
    },
    include: {
      images: { orderBy: [{ isPrimary: "desc" }, { sortOrder: "asc" }], take: 1 },
      primaryCategory: true,
      variants: {
        where: { isActive: true },
        orderBy: [{ isDefault: "desc" }, { id: "asc" }],
        take: 1,
      },
    },
    take: 4,
  });

  return { product, related };
}

export async function getPageData(slug: string): Promise<Page | null> {
  return prisma.page.findUnique({ where: { slug } });
}

/* ── Product Reviews ──────────────────────────────────────────── */

export type ReviewWithUser = {
  id: bigint;
  userId: bigint;
  productId: bigint;
  rating: number;
  title: string | null;
  body: string | null;
  status: string;
  reply: string | null;
  repliedAt: Date | null;
  createdAt: Date | null;
  user: { name: string };
};

export async function getProductReviews(productId: bigint): Promise<{
  reviews: ReviewWithUser[];
  stats: { average: number | null; count: number; distribution: number[] };
}> {
  const reviews = await prisma.review.findMany({
    where: { productId, status: "approved" },
    orderBy: { createdAt: "desc" },
    select: {
      id: true,
      userId: true,
      productId: true,
      rating: true,
      title: true,
      body: true,
      status: true,
      reply: true,
      repliedAt: true,
      createdAt: true,
      user: { select: { name: true } },
    },
  });

  const count = reviews.length;
  const average =
    count > 0
      ? Math.round((reviews.reduce((s, r) => s + r.rating, 0) / count) * 10) / 10
      : null;

  const distribution = [1, 2, 3, 4, 5].map((star) =>
    reviews.filter((r) => r.rating === star).length,
  );

  return { reviews, stats: { average, count, distribution } };
}

export async function getPostsData(): Promise<Array<Post & { author: User | null }>> {
  return prisma.post.findMany({
    where: { status: { in: ["published", "publish", "active"] } },
    orderBy: { publishedAt: "desc" },
    include: { author: true },
  });
}

export async function getPostData(
  slug: string,
): Promise<{
  post: Post & { author: User | null };
  latest: Post[];
} | null> {
  const post = await prisma.post.findUnique({
    where: { slug },
    include: { author: true },
  });

  if (!post) return null;

  const latest = await prisma.post.findMany({
    where: {
      status: { in: ["published", "publish", "active"] },
      id: { not: post.id },
    },
    orderBy: { publishedAt: "desc" },
    take: 4,
  });

  return { post, latest };
}

export async function getHeaderCounts() {
  const { user, guestToken } = await getAuthContext();
  if (!user && !guestToken) {
    return {
      cartCount: 0,
      wishlistCount: 0,
    };
  }

  const [cart, wishlist] = await Promise.all([
    prisma.cart.findFirst({
      where: user
        ? { userId: user.id, status: "active" }
        : { guestToken: guestToken ?? "", status: "active" },
      include: { items: true },
    }),
    prisma.wishlist.findFirst({
      where: user ? { userId: user.id } : { guestToken: guestToken ?? "" },
      include: { items: true },
    }),
  ]);

  return {
    cartCount: cart?.items.reduce((sum, item) => sum + item.quantity, 0) ?? 0,
    wishlistCount: wishlist?.items.length ?? 0,
  };
}

export async function getCartData(): Promise<CartView | null> {
  const { user, guestToken } = await getAuthContext();
  if (!user && !guestToken) return null;

  return prisma.cart.findFirst({
    where: user
      ? { userId: user.id, status: "active" }
      : { guestToken: guestToken ?? "", status: "active" },
    include: {
      items: {
        include: {
          product: {
            include: {
              images: {
                orderBy: [{ isPrimary: "desc" }, { sortOrder: "asc" }],
                take: 1,
              },
              primaryCategory: true,
            },
          },
          variant: true,
        },
        orderBy: { id: "asc" },
      },
    },
  });
}

export async function getWishlistData(): Promise<WishlistView | null> {
  const { user, guestToken } = await getAuthContext();
  if (!user && !guestToken) return null;

  return prisma.wishlist.findFirst({
    where: user ? { userId: user.id } : { guestToken: guestToken ?? "" },
    include: {
      items: {
        include: {
          product: {
            include: {
              images: {
                orderBy: [{ isPrimary: "desc" }, { sortOrder: "asc" }],
                take: 1,
              },
              primaryCategory: true,
              variants: {
                where: { isActive: true },
                orderBy: [{ isDefault: "desc" }, { id: "asc" }],
                take: 1,
              },
            },
          },
          variant: true,
        },
        orderBy: { id: "desc" },
      },
    },
  });
}

export async function getAccountData(
  userId: bigint,
): Promise<{
  orders: Order[];
  addresses: Address[];
}> {
  const [orders, addresses] = await Promise.all([
    prisma.order.findMany({
      where: { userId },
      orderBy: { placedAt: "desc" },
      take: 10,
    }),
    prisma.address.findMany({
      where: { userId },
      orderBy: [{ isDefault: "desc" }, { id: "desc" }],
    }),
  ]);

  return { orders, addresses };
}

export type OrderDetail = Order & { items: Array<OrderItem & { product: { slug: string; images: { path: string }[] } | null; variant: ProductVariant | null }> };

export async function getOrderDetail(
  userId: bigint,
  orderId: bigint,
): Promise<OrderDetail | null> {
  const order = await prisma.order.findFirst({
    where: { id: orderId, userId },
    include: {
      items: {
        include: {
          product: { select: { slug: true, images: { select: { path: true } } } },
          variant: true,
        },
      },
    },
  });
  return order as OrderDetail | null;
}

export async function getAdminDashboardData(): Promise<{
  productCount: number;
  orderCount: number;
  customerCount: number;
  categoryCount: number;
  recentProducts: DashboardProduct[];
  recentOrders: Order[];
}> {
  const [productCount, orderCount, customerCount, categoryCount, recentProducts, recentOrders] =
    await Promise.all([
      prisma.product.count(),
      prisma.order.count(),
      prisma.user.count({ where: { role: "customer" } }),
      prisma.category.count(),
      prisma.product.findMany({
        include: { primaryCategory: true },
        orderBy: { id: "desc" },
        take: 6,
      }),
      prisma.order.findMany({
        orderBy: { placedAt: "desc" },
        take: 6,
      }),
    ]);

  return {
    productCount,
    orderCount,
    customerCount,
    categoryCount,
    recentProducts,
    recentOrders,
  };
}
