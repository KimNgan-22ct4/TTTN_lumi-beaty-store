import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "@prisma/client";
import * as path from "path";
import { loadEnvConfig } from "@next/env";

loadEnvConfig(path.resolve(__dirname, ".."));

const dbUrl =
  process.env.DATABASE_URL ||
  "postgresql://postgres:211004@127.0.0.1:5432/lumi_beauty";

const adapter = new PrismaPg(dbUrl);
const prisma = new PrismaClient({ adapter });

const categories = [
  {
    name: "Skincare",
    slug: "skincare",
    description: "Chăm sóc da mặt và cơ thể toàn diện",
    sortOrder: 1,
  },
  {
    name: "Makeup",
    slug: "makeup",
    description: "Trang điểm chuyên nghiệp, đa dạng sắc màu",
    sortOrder: 2,
  },
  {
    name: "Serum & Essence",
    slug: "serum-essence",
    description: "Tinh chất dưỡng da chuyên sâu, hiệu quả vượt trội",
    sortOrder: 3,
  },
  {
    name: "Cleanser",
    slug: "cleanser",
    description: "Làm sạch da dịu nhẹ, giữ ẩm tối ưu",
    sortOrder: 4,
  },
  {
    name: "Sunscreen",
    slug: "sunscreen",
    description: "Kem chống nắng bảo vệ da mọi lúc mọi nơi",
    sortOrder: 5,
  },
  {
    name: "Fragrance",
    slug: "fragrance",
    description: "Nước hoa và xịt thơm cao cấp",
    sortOrder: 6,
  },
];

const products = [
  // ─── Skincare ───
  {
    name: "Laneige Water Sleeping Mask",
    slug: "laneige-water-sleeping-mask",
    categorySlug: "skincare",
    type: "variable",
    status: "published",
    excerpt: "Mặt nạ ngủ dưỡng ẩm sâu, phục hồi da qua đêm với công nghệ AGUA™",
    description:
      "<p>Laneige Water Sleeping Mask là mặt nạ ngủ bán chạy số 1 Hàn Quốc. Công nghệ AGUA™ độc quyền cung cấp độ ẩm liên tục suốt đêm, giúp da mềm mại và rạng rỡ khi thức dậy.</p><p>Thành phần Sleepscent™ với tinh dầu hoa orange blossom và tinh chất White Lotus giúp thư giãn giác quan, mang lại giấc ngủ ngon và làn da khỏe mạnh.</p>",
    priceMin: 390000,
    priceMax: 850000,
    compareAtPriceMin: 490000,
    compareAtPriceMax: 990000,
    stockStatus: "instock",
    isActive: true,
    isFeatured: true,
    variants: [
      { volume: "25ml", shade: null, price: 390000, compareAtPrice: 490000 },
      { volume: "70ml", shade: null, price: 550000, compareAtPrice: 650000 },
      { volume: "200ml", shade: null, price: 850000, compareAtPrice: 990000 },
    ],
    images: [
      "https://images.unsplash.com/photo-1612817288484-6f916006741a?w=800&q=80",
      "https://images.unsplash.com/photo-1619451683756-8e3c26e7a07c?w=800&q=80",
    ],
  },
  {
    name: "La Mer Crème de la Mer",
    slug: "la-mer-creme-de-la-mer",
    categorySlug: "skincare",
    type: "variable",
    status: "published",
    excerpt: "Kem dưỡng ẩm huyền thoại với công nghệ Miracle Broth™ tái tạo da",
    description:
      "<p>Crème de la Mer là kem dưỡng da đẳng cấp thế giới, được tạo ra từ công nghệ Miracle Broth™ – hỗn hợp tảo biển và 12 thành phần thiên nhiên lên men đặc biệt.</p><p>Kem giúp tái tạo da chuyên sâu, giảm nhăn, cải thiện độ đàn hồi và mang lại làn da trẻ trung, rạng rỡ sau mỗi lần sử dụng.</p>",
    priceMin: 2800000,
    priceMax: 7500000,
    compareAtPriceMin: null,
    compareAtPriceMax: null,
    stockStatus: "instock",
    isActive: true,
    isFeatured: true,
    variants: [
      { volume: "15ml", shade: null, price: 2800000, compareAtPrice: null },
      { volume: "30ml", shade: null, price: 4500000, compareAtPrice: null },
      { volume: "60ml", shade: null, price: 7500000, compareAtPrice: null },
    ],
    images: [
      "https://images.unsplash.com/photo-1556228720-195a672e8a03?w=800&q=80",
      "https://images.unsplash.com/photo-1617897903246-719242758050?w=800&q=80",
    ],
  },
  {
    name: "Estée Lauder Advanced Night Repair",
    slug: "estee-lauder-advanced-night-repair",
    categorySlug: "skincare",
    type: "variable",
    status: "published",
    excerpt: "Kem phục hồi ban đêm huyền thoại, giảm 5 dấu hiệu lão hóa chỉ sau 4 tuần",
    description:
      "<p>Advanced Night Repair là sản phẩm chủ lực của Estée Lauder — serum đa tác dụng giúp da phục hồi, trẻ hóa và rạng rỡ sau một đêm dài.</p><p>Công thức với Chronolux™ Power Signal Technology hỗ trợ cơ chế tự phục hồi tự nhiên của da, giảm thâm nám, mịn da và cải thiện kết cấu da vượt trội.</p>",
    priceMin: 1250000,
    priceMax: 2900000,
    compareAtPriceMin: 1500000,
    compareAtPriceMax: 3200000,
    stockStatus: "instock",
    isActive: true,
    isFeatured: false,
    variants: [
      { volume: "20ml", shade: null, price: 1250000, compareAtPrice: 1500000 },
      { volume: "50ml", shade: null, price: 1990000, compareAtPrice: 2300000 },
      { volume: "100ml", shade: null, price: 2900000, compareAtPrice: 3200000 },
    ],
    images: [
      "https://images.unsplash.com/photo-1598440947619-2c35fc9aa908?w=800&q=80",
    ],
  },

  // ─── Makeup ───
  {
    name: "Charlotte Tilbury Airbrush Flawless Foundation",
    slug: "charlotte-tilbury-airbrush-flawless-foundation",
    categorySlug: "makeup",
    type: "variable",
    status: "published",
    excerpt: "Kem nền mịn như retouched với độ che phủ 16 giờ, không bóng nhờn",
    description:
      "<p>Airbrush Flawless Foundation của Charlotte Tilbury cho lớp trang điểm hoàn hảo như được chỉnh sửa trong ảnh. Công thức 16HR Wear kết hợp Hyaluronic Acid và Collagen giúp da ẩm mượt suốt cả ngày.</p><p>Có sẵn 44 tông màu phù hợp với mọi tone da, từ sáng đến tối.</p>",
    priceMin: 1450000,
    priceMax: 1450000,
    compareAtPriceMin: null,
    compareAtPriceMax: null,
    stockStatus: "instock",
    isActive: true,
    isFeatured: true,
    variants: [
      { volume: "30ml", shade: "1 Neutral", price: 1450000, compareAtPrice: null },
      { volume: "30ml", shade: "3 Neutral", price: 1450000, compareAtPrice: null },
      { volume: "30ml", shade: "5 Neutral", price: 1450000, compareAtPrice: null },
      { volume: "30ml", shade: "7 Neutral", price: 1450000, compareAtPrice: null },
      { volume: "30ml", shade: "9 Cool", price: 1450000, compareAtPrice: null },
      { volume: "30ml", shade: "11 Cool", price: 1450000, compareAtPrice: null },
    ],
    images: [
      "https://images.unsplash.com/photo-1522335789203-aabd1fc54bc9?w=800&q=80",
      "https://images.unsplash.com/photo-1571781926291-c477ebfd024b?w=800&q=80",
    ],
  },
  {
    name: "NARS Radiant Creamy Concealer",
    slug: "nars-radiant-creamy-concealer",
    categorySlug: "makeup",
    type: "variable",
    status: "published",
    excerpt: "Che khuyết điểm che phủ hoàn hảo, kết cấu kem mịn không bết dính",
    description:
      "<p>NARS Radiant Creamy Concealer là concealer được vinh danh 'Best Concealer' nhiều năm liên tiếp. Kết cấu kem nhẹ nhàng, dễ tán đều và có khả năng che phủ cao che đi quầng thâm, khuyết điểm.</p><p>Công thức với Squalane và Hyaluronic Acid giữ ẩm cho vùng da mỏng quanh mắt cả ngày dài.</p>",
    priceMin: 780000,
    priceMax: 780000,
    compareAtPriceMin: 920000,
    compareAtPriceMax: 920000,
    stockStatus: "instock",
    isActive: true,
    isFeatured: true,
    variants: [
      { volume: "6ml", shade: "Chantilly (Light)", price: 780000, compareAtPrice: 920000 },
      { volume: "6ml", shade: "Vanilla (Light-Medium)", price: 780000, compareAtPrice: 920000 },
      { volume: "6ml", shade: "Custard (Medium)", price: 780000, compareAtPrice: 920000 },
      { volume: "6ml", shade: "Syracuse (Medium-Dark)", price: 780000, compareAtPrice: 920000 },
      { volume: "6ml", shade: "Espresso (Dark)", price: 780000, compareAtPrice: 920000 },
    ],
    images: [
      "https://images.unsplash.com/photo-1596462502278-27bfdc403348?w=800&q=80",
    ],
  },
  {
    name: "MAC Ruby Woo Retro Matte Lipstick",
    slug: "mac-ruby-woo-retro-matte-lipstick",
    categorySlug: "makeup",
    type: "variable",
    status: "published",
    excerpt: "Son môi đỏ Ruby Woo huyền thoại, lì mịn 8 giờ, biểu tượng làm đẹp toàn cầu",
    description:
      "<p>MAC Ruby Woo là một trong những sản phẩm son môi best-seller của mọi thời đại. Màu đỏ cổ điển với công thức Matte mịn lì, bền màu đến 8 giờ.</p><p>Thành phần dưỡng môi giúp môi mềm mại, không khô nứt. Phù hợp với mọi tone da.</p>",
    priceMin: 590000,
    priceMax: 590000,
    compareAtPriceMin: null,
    compareAtPriceMax: null,
    stockStatus: "instock",
    isActive: true,
    isFeatured: false,
    variants: [
      { volume: "3g", shade: "Ruby Woo (Classic Red)", price: 590000, compareAtPrice: null },
      { volume: "3g", shade: "Russian Red (Blue-Red)", price: 590000, compareAtPrice: null },
      { volume: "3g", shade: "Chili (Brick Red)", price: 590000, compareAtPrice: null },
      { volume: "3g", shade: "Velvet Teddy (Nude)", price: 590000, compareAtPrice: null },
    ],
    images: [
      "https://images.unsplash.com/photo-1586495777744-4e6232bf4c2c?w=800&q=80",
    ],
  },

  // ─── Serum & Essence ───
  {
    name: "SK-II Facial Treatment Essence",
    slug: "sk-ii-facial-treatment-essence",
    categorySlug: "serum-essence",
    type: "variable",
    status: "published",
    excerpt: "Tinh chất nước thần SK-II với 90% Pitera™ — làn da trẻ hóa rõ rệt sau 4 tuần",
    description:
      "<p>SK-II Facial Treatment Essence hay còn gọi là 'nước thần' là sản phẩm nổi tiếng nhất của SK-II. Chứa hơn 90% Pitera™ — chiết xuất từ quá trình lên men nấm men đặc biệt.</p><p>Pitera™ là hỗn hợp vitamin, amino acid, khoáng chất và hữu cơ axit giúp hỗ trợ quá trình tái tạo da tự nhiên, làm da mịn màng, rạng rỡ và trẻ trung hơn.</p>",
    priceMin: 1690000,
    priceMax: 4200000,
    compareAtPriceMin: null,
    compareAtPriceMax: null,
    stockStatus: "instock",
    isActive: true,
    isFeatured: true,
    variants: [
      { volume: "75ml", shade: null, price: 1690000, compareAtPrice: null },
      { volume: "160ml", shade: null, price: 2900000, compareAtPrice: null },
      { volume: "230ml", shade: null, price: 4200000, compareAtPrice: null },
    ],
    images: [
      "https://images.unsplash.com/photo-1620916566398-39f1143ab7be?w=800&q=80",
      "https://images.unsplash.com/photo-1556228578-8c89e6adf883?w=800&q=80",
    ],
  },
  {
    name: "The Ordinary Niacinamide 10% + Zinc 1%",
    slug: "the-ordinary-niacinamide-10-zinc-1",
    categorySlug: "serum-essence",
    type: "variable",
    status: "published",
    excerpt: "Serum Niacinamide kiểm soát dầu, thu nhỏ lỗ chân lông, mờ thâm hiệu quả",
    description:
      "<p>The Ordinary Niacinamide 10% + Zinc 1% là một trong những serum phổ biến nhất thế giới. Niacinamide 10% giúp kiểm soát bã nhờn, thu nhỏ lỗ chân lông và mờ vết thâm.</p><p>Zinc kết hợp cùng Niacinamide tạo hiệu quả kép chống viêm, giảm mụn và làm đều màu da. Phù hợp mọi loại da, đặc biệt da dầu/hỗn hợp.</p>",
    priceMin: 290000,
    priceMax: 290000,
    compareAtPriceMin: 380000,
    compareAtPriceMax: 380000,
    stockStatus: "instock",
    isActive: true,
    isFeatured: false,
    variants: [
      { volume: "30ml", shade: null, price: 290000, compareAtPrice: 380000 },
    ],
    images: [
      "https://images.unsplash.com/photo-1608248597279-f99d160bfcbc?w=800&q=80",
    ],
  },
  {
    name: "Sulwhasoo First Care Activating Serum",
    slug: "sulwhasoo-first-care-activating-serum",
    categorySlug: "serum-essence",
    type: "variable",
    status: "published",
    excerpt: "Tinh chất dưỡng da đầu tiên của Sulwhasoo với thảo dược quý hiếm Jaunhyang™",
    description:
      "<p>Sulwhasoo First Care Activating Serum là bước đầu tiên trong quy trình dưỡng da Sulwhasoo. Chứa JAUM Balancing Complex™ với 5 thảo dược quý hiếm của y học cổ truyền Hàn Quốc.</p><p>Tinh chất giúp cân bằng độ ẩm, tăng khả năng hấp thu của các bước dưỡng da tiếp theo, làm da mịn màng và sáng khỏe.</p>",
    priceMin: 1890000,
    priceMax: 3400000,
    compareAtPriceMin: null,
    compareAtPriceMax: null,
    stockStatus: "instock",
    isActive: true,
    isFeatured: false,
    variants: [
      { volume: "30ml", shade: null, price: 1890000, compareAtPrice: null },
      { volume: "60ml", shade: null, price: 2900000, compareAtPrice: null },
      { volume: "90ml", shade: null, price: 3400000, compareAtPrice: null },
    ],
    images: [
      "https://images.unsplash.com/photo-1611930022073-b7a4ba5fcccd?w=800&q=80",
    ],
  },

  // ─── Cleanser ───
  {
    name: "CeraVe Hydrating Facial Cleanser",
    slug: "cerave-hydrating-facial-cleanser",
    categorySlug: "cleanser",
    type: "variable",
    status: "published",
    excerpt: "Sữa rửa mặt dịu nhẹ với Ceramide và Hyaluronic Acid, không gây khô căng",
    description:
      "<p>CeraVe Hydrating Facial Cleanser được bác sĩ da liễu khuyên dùng. Chứa 3 loại Ceramide thiết yếu và Hyaluronic Acid giúp làm sạch nhẹ nhàng mà không phá vỡ hàng rào bảo vệ da.</p><p>Phù hợp với da nhạy cảm, da khô. Không cồn, không hương liệu, không gây kích ứng.</p>",
    priceMin: 220000,
    priceMax: 450000,
    compareAtPriceMin: 280000,
    compareAtPriceMax: 560000,
    stockStatus: "instock",
    isActive: true,
    isFeatured: false,
    variants: [
      { volume: "87ml", shade: null, price: 220000, compareAtPrice: 280000 },
      { volume: "236ml", shade: null, price: 350000, compareAtPrice: 430000 },
      { volume: "473ml", shade: null, price: 450000, compareAtPrice: 560000 },
    ],
    images: [
      "https://images.unsplash.com/photo-1526758097130-bab247274f58?w=800&q=80",
    ],
  },
  {
    name: "Bioderma Sensibio H2O Micellar Water",
    slug: "bioderma-sensibio-h2o-micellar-water",
    categorySlug: "cleanser",
    type: "variable",
    status: "published",
    excerpt: "Nước tẩy trang Micellar nổi tiếng toàn cầu, dịu nhẹ tối đa cho da nhạy cảm",
    description:
      "<p>Bioderma Sensibio H2O là nước tẩy trang Micellar nổi tiếng nhất thế giới, được bán ra hơn 1 sản phẩm mỗi giây. Công thức dựa trên sinh học với hàng nghìn phân tử Micelle tẩy sạch bụi bẩn, bã nhờn và makeup.</p><p>Không cần rửa lại với nước, không gây kích ứng, phù hợp ngay cả với da nhạy cảm nhất.</p>",
    priceMin: 195000,
    priceMax: 490000,
    compareAtPriceMin: null,
    compareAtPriceMax: null,
    stockStatus: "instock",
    isActive: true,
    isFeatured: false,
    variants: [
      { volume: "100ml", shade: null, price: 195000, compareAtPrice: null },
      { volume: "250ml", shade: null, price: 320000, compareAtPrice: null },
      { volume: "500ml", shade: null, price: 490000, compareAtPrice: null },
    ],
    images: [
      "https://images.unsplash.com/photo-1556228453-efd6c1ff04f6?w=800&q=80",
    ],
  },

  // ─── Sunscreen ───
  {
    name: "Anessa Perfect UV Sunscreen Skincare Milk",
    slug: "anessa-perfect-uv-sunscreen",
    categorySlug: "sunscreen",
    type: "variable",
    status: "published",
    excerpt: "Kem chống nắng SPF50+ PA++++ Nhật Bản — bảo vệ tối ưu, kết cấu nước nhẹ nhàng",
    description:
      "<p>Anessa Perfect UV Sunscreen Skincare Milk là kem chống nắng hàng đầu Nhật Bản với chỉ số SPF50+ PA++++. Công nghệ Aqua Booster độc quyền giúp màng lọc UV bền vững hơn khi tiếp xúc với nước và mồ hôi.</p><p>Kết cấu dạng milk nhẹ nhàng, thấm nhanh, không để lại vệt trắng. Có thêm thành phần dưỡng da.</p>",
    priceMin: 390000,
    priceMax: 650000,
    compareAtPriceMin: 480000,
    compareAtPriceMax: 790000,
    stockStatus: "instock",
    isActive: true,
    isFeatured: true,
    variants: [
      { volume: "20ml", shade: null, price: 390000, compareAtPrice: 480000 },
      { volume: "60ml", shade: null, price: 650000, compareAtPrice: 790000 },
    ],
    images: [
      "https://images.unsplash.com/photo-1556228720-195a672e8a03?w=800&q=80",
    ],
  },

  // ─── Fragrance ───
  {
    name: "Chanel Chance Eau Tendre",
    slug: "chanel-chance-eau-tendre",
    categorySlug: "fragrance",
    type: "variable",
    status: "published",
    excerpt: "Nước hoa nữ tính, tươi mát với hương grapefruit và hoa hồng — biểu tượng Chanel",
    description:
      "<p>Chanel Chance Eau Tendre là phiên bản nữ tính và tươi mát nhất trong dòng Chance. Hương đầu rực rỡ của grapefruit và quince hòa quyện với hương hoa hồng Grasse và hoa nhài trắng.</p><p>Hương cuối ấm áp với white musk và cedar. Lưu hương 6-8 tiếng, lan tỏa nhẹ nhàng và quyến rũ.</p>",
    priceMin: 2800000,
    priceMax: 5900000,
    compareAtPriceMin: null,
    compareAtPriceMax: null,
    stockStatus: "instock",
    isActive: true,
    isFeatured: true,
    variants: [
      { volume: "35ml", shade: null, price: 2800000, compareAtPrice: null },
      { volume: "50ml", shade: null, price: 3900000, compareAtPrice: null },
      { volume: "100ml", shade: null, price: 5900000, compareAtPrice: null },
    ],
    images: [
      "https://images.unsplash.com/photo-1541643600914-78b084683702?w=800&q=80",
      "https://images.unsplash.com/photo-1592945403244-b3fbafd7f539?w=800&q=80",
    ],
  },
];

async function main() {
  console.log("🌸 Starting Lumi Beauty seed...\n");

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
  await prisma.setting.deleteMany();
  console.log("   Done.\n");

  // Create categories
  console.log("📁 Creating categories...");
  const createdCategories: Record<string, { id: bigint }> = {};
  for (const cat of categories) {
    const created = await prisma.category.create({
      data: {
        name: cat.name,
        slug: cat.slug,
        description: cat.description,
        sortOrder: cat.sortOrder,
        isActive: true,
        createdAt: new Date(),
        updatedAt: new Date(),
      },
    });
    createdCategories[cat.slug] = created;
  }
  console.log(`   Created ${categories.length} categories.\n`);

  // Create products with variants and images
  console.log("💄 Creating cosmetics products...");
  let productCount = 0;
  let variantCount = 0;
  let imageCount = 0;

  for (const p of products) {
    const cat = createdCategories[p.categorySlug];
    if (!cat) {
      console.warn(`   ⚠️  Category not found for product: ${p.name}`);
      continue;
    }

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
        compareAtPriceMin: p.compareAtPriceMin ? BigInt(p.compareAtPriceMin) : null,
        compareAtPriceMax: p.compareAtPriceMax ? BigInt(p.compareAtPriceMax) : null,
        stockStatus: p.stockStatus,
        isActive: p.isActive,
        isFeatured: p.isFeatured,
        currency: "VND",
        primaryCategoryId: cat.id,
        publishedAt: new Date(),
        createdAt: new Date(),
        updatedAt: new Date(),
      },
    });
    productCount++;

    // Create variants
    for (let vi = 0; vi < p.variants.length; vi++) {
      const v = p.variants[vi];
      // Build title from volume and shade
      const titleParts = [v.volume, v.shade].filter(Boolean);
      const title = titleParts.join(" / ");
      // Build optionValues
      const optionValues: Record<string, string> = { volume: v.volume };
      if (v.shade) optionValues.shade = v.shade;

      await prisma.productVariant.create({
        data: {
          productId: product.id,
          title,
          optionValues: JSON.stringify(optionValues),
          price: BigInt(v.price),
          compareAtPrice: v.compareAtPrice ? BigInt(v.compareAtPrice) : null,
          stockQuantity: Math.floor(Math.random() * 60) + 10,
          stockStatus: "instock",
          isActive: true,
          isDefault: vi === 0,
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
        categoryId: cat.id,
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
        title: "Lumi Beauty — Tỏa sáng mỗi ngày",
        subtitle: "Khám phá bộ sưu tập Skincare & Makeup cao cấp",
        image: "https://images.unsplash.com/photo-1512207736890-6ffed8a84e8d?auto=format&fit=crop&w=1920&q=82",
        link: "/shop",
        ctaText: "Khám Phá Ngay",
        location: "hero",
        sortOrder: 1,
        isActive: true,
      },
      {
        title: "Skincare Routine 2025",
        subtitle: "Làn da khỏe đẹp từ bên trong",
        image: "https://images.unsplash.com/photo-1556228578-8c89e6adf883?auto=format&fit=crop&w=1920&q=82",
        link: "/shop?category=skincare",
        ctaText: "Xem Ngay",
        location: "hero",
        sortOrder: 2,
        isActive: true,
      },
      {
        title: "Best Seller Makeup",
        subtitle: "Những sản phẩm trang điểm được yêu thích nhất",
        image: "https://images.unsplash.com/photo-1522335789203-aabd1fc54bc9?auto=format&fit=crop&w=1920&q=82",
        link: "/shop?category=makeup",
        ctaText: "Mua Ngay",
        location: "hero",
        sortOrder: 3,
        isActive: true,
      },
      {
        title: "Free Shipping",
        subtitle: "Miễn phí vận chuyển cho đơn từ 500K",
        image: "https://images.unsplash.com/photo-1596462502278-27bfdc403348?auto=format&fit=crop&w=800&q=80",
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
      { groupName: "general", key: "store_name",       type: "string",  value: "Lumi Beauty",               isPublic: true },
      { groupName: "general", key: "store_tagline",    type: "string",  value: "Tỏa sáng mỗi ngày",         isPublic: true },
      { groupName: "general", key: "currency",         type: "string",  value: "VND",                        isPublic: true },
      { groupName: "general", key: "currency_symbol",  type: "string",  value: "₫",                          isPublic: true },
      { groupName: "general", key: "currency_locale",  type: "string",  value: "vi-VN",                      isPublic: true },
      { groupName: "shop",    key: "per_page",         type: "number",  value: "12",                         isPublic: true },
      { groupName: "shop",    key: "featured_only",    type: "boolean", value: "false",                      isPublic: true },
      { groupName: "contact", key: "email",            type: "string",  value: "hello@lumibeauty.vn",        isPublic: true },
      { groupName: "contact", key: "phone",            type: "string",  value: "1900 6868",                  isPublic: true },
      { groupName: "contact", key: "address",          type: "string",  value: "72 Lê Thánh Tôn, Quận 1, TP. Hồ Chí Minh", isPublic: true },
      { groupName: "social",  key: "instagram",        type: "string",  value: "https://instagram.com/lumibeauty.vn", isPublic: true },
      { groupName: "social",  key: "facebook",         type: "string",  value: "https://facebook.com/lumibeautyvn",  isPublic: true },
    ],
  });
  console.log("   Settings created.\n");

  console.log("✅ Seed completed successfully!");
  console.log("\n📊 Summary:");
  console.log(`   • ${categories.length} categories`);
  console.log(`   • ${productCount} products`);
  console.log(`   • ${variantCount} variants`);
  console.log(`   • ${imageCount} images`);
  console.log(`   • 4 banners`);
  console.log(`   • 12 settings`);
}

main()
  .catch((e) => {
    console.error("❌ Seed failed:", e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
