import type { Post, User } from "@prisma/client";

export type PostWithAuthor = Post & { author: User | null };

const HERO_IMAGES = [
  "https://images.unsplash.com/photo-1544367567-0f2fcb009e0b?auto=format&fit=crop&w=1200&q=82",
  "https://images.unsplash.com/photo-1518611012118-696072aa579a?auto=format&fit=crop&w=1200&q=82",
  "https://images.unsplash.com/photo-1571019614242-c5c5dee9f50b?auto=format&fit=crop&w=1200&q=82",
  "https://images.unsplash.com/photo-1593079831268-3381b0db4a43?auto=format&fit=crop&w=1200&q=82",
  "https://images.unsplash.com/photo-1517836357463-d25dfeac3438?auto=format&fit=crop&w=1200&q=82",
];

const DEFAULT_TAGS_POOL = [
  ["Trending", "Training"],
  ["Yoga", "Sống khỏe"],
  ["Chạy bộ"],
  ["Performance"],
  ["Sneaker", "Street"],
];

const DEFAULT_CATEGORIES = ["Sống khỏe", "Training", "Performance", "Tin thể thao"];

function readMetaString(meta: unknown, key: string): string | null {
  if (!meta || typeof meta !== "object") return null;
  const v = (meta as Record<string, unknown>)[key];
  return typeof v === "string" && v.trim() ? v : null;
}

function readMetaStringArray(meta: unknown, key: string): string[] {
  if (!meta || typeof meta !== "object") return [];
  const v = (meta as Record<string, unknown>)[key];
  if (!Array.isArray(v)) return [];
  return v.filter((x): x is string => typeof x === "string" && x.trim().length > 0);
}

/** Hiển thị card tin tức: ưu tiên meta JSON, fallback ổn định theo post.id */
export function getStoryCardDisplay(post: Post & { author?: User | null | null }) {
  const meta = post.meta;
  const idNum = Number(post.id);
  const image =
    readMetaString(meta, "featuredImage") ??
    readMetaString(meta, "image") ??
    readMetaString(meta, "cover") ??
    HERO_IMAGES[idNum % HERO_IMAGES.length]!;

  const tagsFromMeta = readMetaStringArray(meta, "tags");
  const tags =
    tagsFromMeta.length > 0
      ? tagsFromMeta.slice(0, 2)
      : DEFAULT_TAGS_POOL[idNum % DEFAULT_TAGS_POOL.length]!;

  const category =
    readMetaString(meta, "category") ?? DEFAULT_CATEGORIES[idNum % DEFAULT_CATEGORIES.length]!;

  const views = 120 + (idNum % 920);
  const comments = 2 + (idNum % 38);

  const authorName = post.author?.name?.trim() || "Nike Editorial";

  return {
    image,
    tags,
    category,
    views,
    comments,
    authorName,
  };
}

const CHUYEN_SLUGS = ["song-khoe", "training", "chay", "bong-ro", "phu-kien"] as const;

/** Slug chuyên mục ổn định theo bài (meta.categorySlug hoặc hash id) — dùng lọc sidebar */
export function postChuyenSlug(post: PostWithAuthor): string {
  const fromMeta = readMetaString(post.meta, "categorySlug");
  if (fromMeta) return fromMeta;
  return CHUYEN_SLUGS[Number(post.id) % CHUYEN_SLUGS.length]!;
}

export const STORY_SIDEBAR_CATEGORIES = [
  { label: "Tất cả tin", href: "/stories" },
  { label: "Sống khỏe", href: "/stories?chuyen-muc=song-khoe" },
  { label: "Training", href: "/stories?chuyen-muc=training" },
  { label: "Chạy & đi bộ", href: "/stories?chuyen-muc=chay" },
  { label: "Bóng rổ", href: "/stories?chuyen-muc=bong-ro" },
  { label: "Phụ kiện", href: "/stories?chuyen-muc=phu-kien" },
];

export const STORY_POPULAR_TAGS = [
  "Nike",
  "Just Do It",
  "Running",
  "Training",
  "Air Max",
  "Basketball",
  "Yoga",
  "Streetwear",
  "Marathon",
];
