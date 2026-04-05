import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

const categories = [
  {
    name: "Giày Chạy Bộ",
    slug: "giay-chay-bo",
    description: "Giày chạy bộ chuyên dụng cho mọi cự ly",
    sortOrder: 1,
  },
  {
    name: "Giày Bóng Rổ",
    slug: "giay-bong-ro",
    description: "Giày bóng rổ với độ bám và hỗ trợ cổ chân",
    sortOrder: 2,
  },
  {
    name: "Giày Thời Trang",
    slug: "giay-thoi-trang",
    description: "Giày sneaker thời trang cho phong cách cá nhân",
    sortOrder: 3,
  },
  {
    name: "Giày Tập Luyện",
    slug: "giay-tap-luyen",
    description: "Giày gym, training đa năng",
    sortOrder: 4,
  },
];

const products = [
  {
    name: "Nike Air Max 90",
    slug: "nike-air-max-90",
    type: "variable",
    status: "published",
    excerpt: "Biểu tượng sneaker với bộ đệm Air Max nổi bật",
    description:
      "<p>Nike Air Max 90 ra mắt năm 1990 với thiết kế cách mạng và bộ đệm Air có thể nhìn thấy. Đây là đôi giày đã định nghĩa lại ngành giày thể thao và trở thành biểu tượng văn hóa.</p><p>Upper bằng da và lưới cho phép thông thoáng, trong khi đế giữa với công nghệ Air Max mang lại cảm giác êm ái tuyệt vời.</p>",
    priceMin: 4500000,
    priceMax: 5500000,
    stockStatus: "instock",
    isActive: true,
    isFeatured: true,
    variants: [
      { size: "38", color: "White", colorHex: "#FFFFFF", price: 4500000 },
      { size: "39", color: "White", colorHex: "#FFFFFF", price: 4500000 },
      { size: "40", color: "White", colorHex: "#FFFFFF", price: 4500000 },
      { size: "41", color: "White", colorHex: "#FFFFFF", price: 4700000 },
      { size: "42", color: "White", colorHex: "#FFFFFF", price: 4700000 },
      { size: "43", color: "White", colorHex: "#FFFFFF", price: 4900000 },
      { size: "44", color: "White", colorHex: "#FFFFFF", price: 4900000 },
      { size: "45", color: "White", colorHex: "#FFFFFF", price: 5500000 },
    ],
    images: [
      "https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=800&q=80",
      "https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=800&q=80&flip",
    ],
  },
  {
    name: "Nike Air Force 1 '07",
    slug: "nike-air-force-1-07",
    type: "variable",
    status: "published",
    excerpt: "Đôi giày huyền thoại từ năm 1982, biểu tượng streetwear",
    description:
      "<p>Nike Air Force 1 là đôi giày basketball đầu tiên có công nghệ Air, ra mắt năm 1982. Đến nay, đây là một trong những đôi giày bán chạy nhất mọi thời đại.</p><p>Thiết kế clean với upper da toàn bộ và icon Air Force 1 trở thành must-have trong tủ đồ của mọi tín đồ giày.</p>",
    priceMin: 3900000,
    priceMax: 5200000,
    stockStatus: "instock",
    isActive: true,
    isFeatured: true,
    variants: [
      { size: "38", color: "Triple White", colorHex: "#F5F5F5", price: 3900000 },
      { size: "39", color: "Triple White", colorHex: "#F5F5F5", price: 3900000 },
      { size: "40", color: "Triple White", colorHex: "#F5F5F5", price: 4200000 },
      { size: "41", color: "Triple White", colorHex: "#F5F5F5", price: 4200000 },
      { size: "42", color: "Triple White", colorHex: "#F5F5F5", price: 4500000 },
      { size: "43", color: "Triple White", colorHex: "#F5F5F5", price: 4500000 },
      { size: "44", color: "Triple White", colorHex: "#F5F5F5", price: 4900000 },
      { size: "45", color: "Triple White", colorHex: "#F5F5F5", price: 5200000 },
    ],
    images: [
      "https://images.unsplash.com/photo-1600185365483-26d7a4cc7519?w=800&q=80",
    ],
  },
  {
    name: "Nike Air Jordan 1 Retro High OG",
    slug: "nike-air-jordan-1-retro-high-og",
    type: "variable",
    status: "published",
    excerpt: "Đôi giày huyền thoại của Michael Jordan, mang tính biểu tượng nhất",
    description:
      "<p>Air Jordan 1 Retro High OG là đôi giày đã thay đổi lịch sử giày thể thao. Được thiết kế cho Michael Jordan năm 1985, đôi giày này đã bị NBA cấm vì vi phạm dress code.</p><p>Thiết kế high-top với dây chuyền Wings, chất liệu da premium và màu sắc Bred kinh điển.</p>",
    priceMin: 5900000,
    priceMax: 7500000,
    stockStatus: "instock",
    isActive: true,
    isFeatured: true,
    variants: [
      { size: "38", color: "Bred", colorHex: "#000000", price: 5900000 },
      { size: "39", color: "Bred", colorHex: "#000000", price: 6200000 },
      { size: "40", color: "Bred", colorHex: "#000000", price: 6500000 },
      { size: "41", color: "Bred", colorHex: "#000000", price: 6800000 },
      { size: "42", color: "Bred", colorHex: "#000000", price: 7000000 },
      { size: "43", color: "Bred", colorHex: "#000000", price: 7200000 },
      { size: "44", color: "Bred", colorHex: "#000000", price: 7500000 },
    ],
    images: [
      "https://images.unsplash.com/photo-1556906781-9a412961c28c?w=800&q=80",
    ],
  },
  {
    name: "Nike Pegasus 41",
    slug: "nike-pegasus-41",
    type: "variable",
    status: "published",
    excerpt: "Giày chạy bộ all-day với công nghệ Air Zoom",
    description:
      "<p>Nike Pegasus là dòng giày chạy bộ bán chạy nhất của Nike. Phiên bản 41 với React foam và 2 túi khí Zoom Air cho trải nghiệm êm ái và năng động.</p><p>Phù hợp cho cả chạy đường dài và luyện tập hàng ngày.</p>",
    priceMin: 4200000,
    priceMax: 5200000,
    stockStatus: "instock",
    isActive: true,
    isFeatured: false,
    variants: [
      { size: "38", color: "Blue", colorHex: "#3B82F6", price: 4200000 },
      { size: "39", color: "Blue", colorHex: "#3B82F6", price: 4200000 },
      { size: "40", color: "Blue", colorHex: "#3B82F6", price: 4500000 },
      { size: "41", color: "Blue", colorHex: "#3B82F6", price: 4700000 },
      { size: "42", color: "Blue", colorHex: "#3B82F6", price: 4900000 },
      { size: "43", color: "Blue", colorHex: "#3B82F6", price: 5100000 },
      { size: "44", color: "Blue", colorHex: "#3B82F6", price: 5200000 },
    ],
    images: [
      "https://images.unsplash.com/photo-1539185441755-769473a23570?w=800&q=80",
    ],
  },
  {
    name: "Nike Air Max 270",
    slug: "nike-air-max-270",
    type: "variable",
    status: "published",
    excerpt: "Giày Nike có gót chân Air lớn nhất từ trước đến nay",
    description:
      "<p>Air Max 270 sở hữu bộ đệm Air lớn nhất trong lịch sử Nike ở gót chân — 270mm. Thiết kế nhẹ, thoáng khí và phong cách urban.</p><p>Phù hợp cho cả thể thao lẫn di chuyển hàng ngày.</p>",
    priceMin: 3800000,
    priceMax: 4800000,
    stockStatus: "instock",
    isActive: true,
    isFeatured: false,
    variants: [
      { size: "38", color: "Black", colorHex: "#1F2937", price: 3800000 },
      { size: "39", color: "Black", colorHex: "#1F2937", price: 4000000 },
      { size: "40", color: "Black", colorHex: "#1F2937", price: 4200000 },
      { size: "41", color: "Black", colorHex: "#1F2937", price: 4400000 },
      { size: "42", color: "Black", colorHex: "#1F2937", price: 4500000 },
      { size: "43", color: "Black", colorHex: "#1F2937", price: 4600000 },
      { size: "44", color: "Black", colorHex: "#1F2937", price: 4800000 },
    ],
    images: [
      "https://images.unsplash.com/photo-1595950653106-6c9ebd614d3a?w=800&q=80",
    ],
  },
  {
    name: "Nike Dunk Low",
    slug: "nike-dunk-low",
    type: "variable",
    status: "published",
    excerpt: "Thiết kế classic từ đội hình bóng rổ đại học, giờ là streetwear icon",
    description:
      "<p>Nike Dunk Low được thiết kế ban đầu cho các đội bóng rổ đại học vào những năm 80. Giờ đây, đôi giày này trở thành một trong những sneaker được săn đón nhất.</p><p>Thiết kế low-top với upper da và colorway đa dạng.</p>",
    priceMin: 3500000,
    priceMax: 5200000,
    stockStatus: "instock",
    isActive: true,
    isFeatured: true,
    variants: [
      { size: "38", color: "Panda", colorHex: "#000000", price: 3500000 },
      { size: "39", color: "Panda", colorHex: "#000000", price: 3700000 },
      { size: "40", color: "Panda", colorHex: "#000000", price: 3900000 },
      { size: "41", color: "Panda", colorHex: "#000000", price: 4100000 },
      { size: "42", color: "Panda", colorHex: "#000000", price: 4300000 },
      { size: "43", color: "Panda", colorHex: "#000000", price: 4600000 },
      { size: "44", color: "Panda", colorHex: "#000000", price: 4900000 },
      { size: "45", color: "Panda", colorHex: "#000000", price: 5200000 },
    ],
    images: [
      "https://images.unsplash.com/photo-1600269452121-4f2416e55c28?w=800&q=80",
    ],
  },
  {
    name: "Nike React Infinity Run",
    slug: "nike-react-infinity-run",
    type: "variable",
    status: "published",
    excerpt: "Giày chạy bộ phòng chấn thương với React foam toàn bộ",
    description:
      "<p>Được phát triển với sự hợp tác của chuyên gia vật lý trị liệu, Nike React Infinity Run được thiết kế để giảm nguy cơ chấn thương chạy bộ.</p><p>Đế giữa Nike React foam toàn bộ mang lại cảm giác êm ái và năng lượng hoàn trả.</p>",
    priceMin: 4800000,
    priceMax: 5800000,
    stockStatus: "instock",
    isActive: true,
    isFeatured: false,
    variants: [
      { size: "38", color: "Teal", colorHex: "#14B8A6", price: 4800000 },
      { size: "39", color: "Teal", colorHex: "#14B8A6", price: 5000000 },
      { size: "40", color: "Teal", colorHex: "#14B8A6", price: 5200000 },
      { size: "41", color: "Teal", colorHex: "#14B8A6", price: 5400000 },
      { size: "42", color: "Teal", colorHex: "#14B8A6", price: 5500000 },
      { size: "43", color: "Teal", colorHex: "#14B8A6", price: 5600000 },
      { size: "44", color: "Teal", colorHex: "#14B8A6", price: 5800000 },
    ],
    images: [
      "https://images.unsplash.com/photo-1606107557195-0e29a4b5b4aa?w=800&q=80",
    ],
  },
  {
    name: "Nike Metcon 9",
    slug: "nike-metcon-9",
    type: "variable",
    status: "published",
    excerpt: "Giày training nặng cho gym và HIIT",
    description:
      "<p>Nike Metcon 9 là đôi giày training nặng nhất của Nike, được thiết kế cho các bài tập sức mạnh, HIIT và CrossFit.</p><p>Đế flat và grip cứng cáp, upper thoáng khí và lớp đệm ổn định.</p>",
    priceMin: 4000000,
    priceMax: 5000000,
    stockStatus: "instock",
    isActive: true,
    isFeatured: false,
    variants: [
      { size: "38", color: "Gray", colorHex: "#6B7280", price: 4000000 },
      { size: "39", color: "Gray", colorHex: "#6B7280", price: 4200000 },
      { size: "40", color: "Gray", colorHex: "#6B7280", price: 4400000 },
      { size: "41", color: "Gray", colorHex: "#6B7280", price: 4600000 },
      { size: "42", color: "Gray", colorHex: "#6B7280", price: 4700000 },
      { size: "43", color: "Gray", colorHex: "#6B7280", price: 4800000 },
      { size: "44", color: "Gray", colorHex: "#6B7280", price: 5000000 },
    ],
    images: [
      "https://images.unsplash.com/photo-1460353581641-37baddab0fa2?w=800&q=80",
    ],
  },
  {
    name: "Nike Air Max 97",
    slug: "nike-air-max-97",
    type: "variable",
    status: "published",
    excerpt: "Thiết kế lấy cảm hứng từ bullet train Nhật Bản",
    description:
      "<p>Nike Air Max 97 lấy cảm hứng từ bullet train Shinkansen của Nhật Bản với các đường sóng đặc trưng. Đây là đôi giày đầu tiên có full-length Air unit.</p><p>Thiết kế chunky retro đang quay trở lại mạnh mẽ.</p>",
    priceMin: 5000000,
    priceMax: 6200000,
    stockStatus: "instock",
    isActive: true,
    isFeatured: false,
    variants: [
      { size: "38", color: "Silver", colorHex: "#C0C0C0", price: 5000000 },
      { size: "39", color: "Silver", colorHex: "#C0C0C0", price: 5200000 },
      { size: "40", color: "Silver", colorHex: "#C0C0C0", price: 5400000 },
      { size: "41", color: "Silver", colorHex: "#C0C0C0", price: 5600000 },
      { size: "42", color: "Silver", colorHex: "#C0C0C0", price: 5800000 },
      { size: "43", color: "Silver", colorHex: "#C0C0C0", price: 6000000 },
      { size: "44", color: "Silver", colorHex: "#C0C0C0", price: 6200000 },
    ],
    images: [
      "https://images.unsplash.com/photo-1552346154-21d32810aba3?w=800&q=80",
    ],
  },
  {
    name: "Nike Blazer Mid '77 Vintage",
    slug: "nike-blazer-mid-77-vintage",
    type: "variable",
    status: "published",
    excerpt: "Thiết kế retro với phong cách vintage đặc trưng",
    description:
      "<p>Nike Blazer Mid '77 là một trong những đôi giày Nike lâu đời nhất. Phiên bản Vintage mang lại vẻ ngoài cũ kỹ nhưng không bao giờ lỗi thời.</p><p>Upper da với chi tiết lỗ thủng đặc trưng, phong cách đơn giản nhưng cuốn hút.</p>",
    priceMin: 3200000,
    priceMax: 4200000,
    stockStatus: "instock",
    isActive: true,
    isFeatured: false,
    variants: [
      { size: "38", color: "Vintage White", colorHex: "#F5F5DC", price: 3200000 },
      { size: "39", color: "Vintage White", colorHex: "#F5F5DC", price: 3400000 },
      { size: "40", color: "Vintage White", colorHex: "#F5F5DC", price: 3600000 },
      { size: "41", color: "Vintage White", colorHex: "#F5F5DC", price: 3800000 },
      { size: "42", color: "Vintage White", colorHex: "#F5F5DC", price: 3900000 },
      { size: "43", color: "Vintage White", colorHex: "#F5F5DC", price: 4000000 },
      { size: "44", color: "Vintage White", colorHex: "#F5F5DC", price: 4200000 },
    ],
    images: [
      "https://images.unsplash.com/photo-1525966222134-fcfa99b8ae77?w=800&q=80",
    ],
  },
];

// Category to product mapping (0-indexed)
const categoryMap = [0, 1, 2, 3, 3, 2, 0, 3, 2, 2]; // Air Max 90->Giay Chay Bo, Dunk->Thoi Trang, etc.

async function main() {
  console.log("🌱 Starting seed...\n");

  // Clear existing data
  console.log("🗑️  Clearing existing data...");
  await prisma.productTag.deleteMany();
  await prisma.categoryProduct.deleteMany();
  await prisma.productImage.deleteMany();
  await prisma.productVariant.deleteMany();
  await prisma.product.deleteMany();
  await prisma.category.deleteMany();
  await prisma.tag.deleteMany();
  await prisma.banner.deleteMany();
  console.log("   Done.\n");

  // Create categories
  console.log("📁 Creating categories...");
  const createdCategories = await Promise.all(
    categories.map((cat) =>
      prisma.category.create({
        data: {
          ...cat,
          createdAt: new Date(),
          updatedAt: new Date(),
        },
      })
    )
  );
  console.log(`   Created ${createdCategories.length} categories.\n`);

  // Create products with variants and images
  console.log("👟 Creating products...");
  let productCount = 0;
  let variantCount = 0;
  let imageCount = 0;

  for (let i = 0; i < products.length; i++) {
    const p = products[i];
    const catIndex = categoryMap[i];

    const product = await prisma.product.create({
      data: {
        name: p.name,
        slug: p.slug,
        type: p.type,
        status: p.status,
        excerpt: p.excerpt,
        description: p.description,
        priceMin: BigInt(p.priceMin),
        priceMax: BigInt(p.priceMax),
        stockStatus: p.stockStatus,
        isActive: p.isActive,
        isFeatured: p.isFeatured,
        currency: "VND",
        primaryCategoryId: createdCategories[catIndex].id,
        publishedAt: new Date(),
        createdAt: new Date(),
        updatedAt: new Date(),
      },
    });
    productCount++;

    // Create variants
    for (const v of p.variants) {
      const variant = await prisma.productVariant.create({
        data: {
          productId: product.id,
          title: `${v.color} / ${v.size}`,
          optionValues: JSON.stringify({ size: v.size, color: v.color, colorHex: v.colorHex }),
          price: BigInt(v.price),
          stockQuantity: Math.floor(Math.random() * 50) + 5,
          stockStatus: "instock",
          isActive: true,
          isDefault: p.variants.indexOf(v) === 0,
          createdAt: new Date(),
          updatedAt: new Date(),
        },
      });
      variantCount++;
    }

    // Create images
    for (let imgIdx = 0; imgIdx < p.images.length; imgIdx++) {
      await prisma.productImage.create({
        data: {
          productId: product.id,
          path: p.images[imgIdx],
          alt: `${p.name} - Hình ${imgIdx + 1}`,
          isPrimary: imgIdx === 0,
          sortOrder: imgIdx,
          disk: "external",
          createdAt: new Date(),
          updatedAt: new Date(),
        },
      });
      imageCount++;
    }

    // Link to primary category
    await prisma.categoryProduct.create({
      data: {
        categoryId: createdCategories[catIndex].id,
        productId: product.id,
        createdAt: new Date(),
        updatedAt: new Date(),
      },
    });

    console.log(`   ✓ ${p.name} (${p.variants.length} variants, ${p.images.length} images)`);
  }
  console.log(`\n   Total: ${productCount} products, ${variantCount} variants, ${imageCount} images.\n`);

  // Create banners
  console.log("🎨 Creating banners...");
  await prisma.banner.createMany({
    data: [
      {
        title: "Nike Air Max 90",
        subtitle: "Bộ sưu tập mùa hè - Giảm đến 20%",
        image: "https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=1200&q=80",
        link: "/products/nike-air-max-90",
        ctaText: "Mua Ngay",
        location: "hero",
        sortOrder: 1,
        isActive: true,
      },
      {
        title: "Air Jordan 1",
        subtitle: "Huyền thoại từ 1985",
        image: "https://images.unsplash.com/photo-1556906781-9a412961c28c?w=1200&q=80",
        link: "/products/nike-air-jordan-1-retro-high-og",
        ctaText: "Khám Phá",
        location: "hero",
        sortOrder: 2,
        isActive: true,
      },
      {
        title: "Nike Dunk Low",
        subtitle: "Panda - Best seller 2024",
        image: "https://images.unsplash.com/photo-1600269452121-4f2416e55c28?w=1200&q=80",
        link: "/products/nike-dunk-low",
        ctaText: "Xem Ngay",
        location: "hero",
        sortOrder: 3,
        isActive: true,
      },
      {
        title: "Free Shipping",
        subtitle: "Miễn phí vận chuyển cho đơn từ 2 triệu",
        image: "https://images.unsplash.com/photo-1600185365483-26d7a4cc7519?w=800&q=80",
        link: null,
        ctaText: null,
        location: "promo",
        sortOrder: 1,
        isActive: true,
      },
    ],
  });
  console.log("   4 banners created.\n");

  // Create settings
  console.log("⚙️  Creating settings...");
  await prisma.setting.createMany({
    data: [
      { groupName: "general", key: "store_name", type: "string", value: "Nike Store Vietnam", isPublic: true },
      { groupName: "general", key: "store_tagline", type: "string", value: "Just Do It", isPublic: true },
      { groupName: "general", key: "currency", type: "string", value: "VND", isPublic: true },
      { groupName: "general", key: "currency_symbol", type: "string", value: "₫", isPublic: true },
      { groupName: "general", key: "currency_locale", type: "string", value: "vi-VN", isPublic: true },
      { groupName: "shop", key: "per_page", type: "number", value: "12", isPublic: true },
      { groupName: "shop", key: "featured_only", type: "boolean", value: "true", isPublic: true },
      { groupName: "contact", key: "email", type: "string", value: "contact@nikestore.vn", isPublic: true },
      { groupName: "contact", key: "phone", type: "string", value: "1900 1234", isPublic: true },
      { groupName: "contact", key: "address", type: "string", value: "123 Nguyễn Huệ, Quận 1, TP.HCM", isPublic: true },
    ],
  });
  console.log("   Settings created.\n");

  console.log("✅ Seed completed successfully!");
  console.log("\n📊 Summary:");
  console.log(`   • ${createdCategories.length} categories`);
  console.log(`   • ${productCount} products`);
  console.log(`   • ${variantCount} variants`);
  console.log(`   • ${imageCount} images`);
  console.log(`   • 4 banners`);
  console.log(`   • 11 settings`);
}

main()
  .catch((e) => {
    console.error("❌ Seed failed:", e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
