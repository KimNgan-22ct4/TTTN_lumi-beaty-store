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
  { name: "Chăm sóc da", slug: "skincare", description: "Sản phẩm chăm sóc da tổng hợp", sortOrder: 1 },
  { name: "Toner / Nước cân bằng", slug: "toner", description: "Nước cân bằng, toner, lotion", sortOrder: 2 },
  { name: "Sữa rửa mặt", slug: "cleanser", description: "Sữa rửa mặt và gel rửa mặt", sortOrder: 3 },
  { name: "Tẩy trang", slug: "makeup-remover", description: "Nước tẩy trang, cleansing oil, balm", sortOrder: 4 },
  { name: "Kem dưỡng", slug: "moisturizer", description: "Kem dưỡng ngày/đêm, cream, lotion", sortOrder: 5 },
  { name: "Serum", slug: "serum-essence", description: "Tinh chất (serum/essence) đặc trị", sortOrder: 6 },
  { name: "Kem chống nắng", slug: "sunscreen", description: "SPF, bảo vệ da khỏi tia UV", sortOrder: 7 },
  { name: "Mặt nạ", slug: "mask", description: "Mặt nạ giấy, rửa, ngủ", sortOrder: 8 },
  { name: "Trang điểm", slug: "makeup", description: "Sản phẩm trang điểm cơ bản", sortOrder: 9 },
  { name: "Son môi", slug: "lipstick", description: "Son thỏi, liquid lipstick, tint", sortOrder: 10 },
  { name: "Phấn má", slug: "blush", description: "Phấn má, cream blush", sortOrder: 11 },
  { name: "Phấn phủ", slug: "powder", description: "Phấn phủ, translucent powder", sortOrder: 12 },
  { name: "Kem nền / Cushion", slug: "foundation", description: "Foundation, BB, Cushion", sortOrder: 13 },
  { name: "Che khuyết điểm", slug: "concealer", description: "Concealer, corrector", sortOrder: 14 },
  { name: "Tạo khối", slug: "bronzer", description: "Bronzer, contour", sortOrder: 15 },
  { name: "Kẻ mắt", slug: "eye-liner", description: "Eyeliner dạng bút, gel, pencil", sortOrder: 16 },
  { name: "Mascara", slug: "mascara", description: "Mascara làm dày, dài mi", sortOrder: 17 },
  { name: "Chì kẻ mày", slug: "eyebrow", description: "Chì, gel kẻ mày", sortOrder: 18 },
  { name: "Phụ kiện làm đẹp", slug: "accessories", description: "Cọ, mút, dụng cụ trang điểm", sortOrder: 19 },
  { name: "Nước hoa", slug: "fragrance", description: "Nước hoa và xịt thơm cao cấp", sortOrder: 20 },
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
  // ─── Toner ───
  {
    name: "Some By Mi AHA BHA PHA 30 Days Miracle Toner",
    slug: "some-by-mi-aha-bha-pha-toner",
    categorySlug: "toner",
    type: "variable",
    status: "published",
    excerpt: "Toner AHA BHA PHA cải thiện kết cấu da, thu nhỏ lỗ chân lông và giảm mụn nhanh chóng",
    description: "<p>Some By Mi AHA BHA PHA 30 Days Miracle Toner là sản phẩm thần thánh cho làn da mụn. Kết hợp 3 loại acid giúp tẩy tế bào chết, làm sạch lỗ chân lông và giảm thâm hiệu quả.</p>",
    priceMin: 220000,
    priceMax: 350000,
    compareAtPriceMin: 280000,
    compareAtPriceMax: 450000,
    stockStatus: "instock",
    isActive: true,
    isFeatured: false,
    variants: [{ volume: "150ml", shade: null, price: 220000, compareAtPrice: 280000 }, { volume: "250ml", shade: null, price: 350000, compareAtPrice: 450000 }],
    images: ["https://images.unsplash.com/photo-1556228578-8c89e6adf883?w=800&q=80"],
  },
  {
    name: "Klairs Supple Preparation Unscented Toner",
    slug: "klairs-supple-preparation-unscented-toner",
    categorySlug: "toner",
    type: "variable",
    status: "published",
    excerpt: "Toner không mùi dịu nhẹ, cấp ẩm và cân bằng da nhạy cảm",
    description: "<p>Klairs Supple Preparation Toner được thiết kế đặc biệt cho da nhạy cảm. Không cồn, không mùi, dưỡng ẩm sâu và cải thiện hàng rào bảo vệ da.</p>",
    priceMin: 310000,
    priceMax: 550000,
    compareAtPriceMin: null,
    compareAtPriceMax: null,
    stockStatus: "instock",
    isActive: true,
    isFeatured: false,
    variants: [{ volume: "180ml", shade: null, price: 310000 }, { volume: "350ml", shade: null, price: 550000 }],
    images: ["https://images.unsplash.com/photo-1620916566398-39f1143ab7be?w=800&q=80"],
  },
  // ─── Serum extra ───
  {
    name: "Paula's Choice RESIST 10% Niacinamide Booster",
    slug: "paulas-choice-10-niacinamide-booster",
    categorySlug: "serum-essence",
    type: "simple",
    status: "published",
    excerpt: "Booster Niacinamide 10% giảm lỗ chân lông và cân bằng bã nhờn chuyên sâu",
    description: "<p>Paula's Choice Niacinamide 10% Booster thu nhỏ lỗ chân lông, giảm dầu nhờn và làm đều màu da. Phù hợp da dầu và hỗn hợp.</p>",
    priceMin: 1050000,
    priceMax: 1050000,
    compareAtPriceMin: null,
    compareAtPriceMax: null,
    stockStatus: "instock",
    isActive: true,
    isFeatured: false,
    variants: [{ volume: "20ml", shade: null, price: 1050000 }],
    images: ["https://images.unsplash.com/photo-1608248597279-f99d160bfcbc?w=800&q=80"],
  },
  {
    name: "Innisfree Jeju Orchid Intensive Cream",
    slug: "innisfree-jeju-orchid-intensive-cream",
    categorySlug: "moisturizer",
    type: "variable",
    status: "published",
    excerpt: "Kem dưỡng từ tinh chất hoa phong lan Jeju, chống lão hóa và cấp ẩm sâu",
    description: "<p>Chiết xuất hoa phong lan Jeju quý hiếm giúp da mềm mịn, đàn hồi và trẻ trung. Kết cấu mịn, thấm nhanh không gây nhờn dính.</p>",
    priceMin: 380000,
    priceMax: 650000,
    compareAtPriceMin: 480000,
    compareAtPriceMax: null,
    stockStatus: "instock",
    isActive: true,
    isFeatured: false,
    variants: [{ volume: "50ml", shade: null, price: 380000, compareAtPrice: 480000 }, { volume: "100ml", shade: null, price: 650000 }],
    images: ["https://images.unsplash.com/photo-1556228720-195a672e8a03?w=800&q=80"],
  },
  // ─── Cleanser extra ───
  {
    name: "La Roche-Posay Toleriane Hydrating Gentle Cleanser",
    slug: "la-roche-posay-toleriane-hydrating-gentle-cleanser",
    categorySlug: "cleanser",
    type: "simple",
    status: "published",
    excerpt: "Sữa rửa mặt dịu nhẹ nhất thế giới, không cồn, không hương liệu",
    description: "<p>La Roche-Posay Toleriane là sữa rửa mặt dịu nhẹ được khuyên dùng cho da nhạy cảm và da bị kích ứng. Chứa Ceramide B3, Glycerin và nước Thermal dịu nhẹ.</p>",
    priceMin: 380000,
    priceMax: 380000,
    compareAtPriceMin: null,
    compareAtPriceMax: null,
    stockStatus: "instock",
    isActive: true,
    isFeatured: false,
    variants: [{ volume: "400ml", shade: null, price: 380000 }],
    images: ["https://images.unsplash.com/photo-1526758097130-bab247274f58?w=800&q=80"],
  },
  {
    name: "Cosrx Low pH Good Morning Gel Cleanser",
    slug: "cosrx-low-ph-good-morning-gel-cleanser",
    categorySlug: "cleanser",
    type: "simple",
    status: "published",
    excerpt: "Gel rửa mặt pH thấp dịu nhẹ, không làm mất cân bằng da",
    description: "<p>Cosrx Low pH Good Morning Gel Cleanser làm sạch dịu nhẹ, không phá vỡ hàng rào bảo vệ tự nhiên của da. Phù hợp sử dụng buổi sáng.</p>",
    priceMin: 185000,
    priceMax: 185000,
    compareAtPriceMin: 240000,
    compareAtPriceMax: 240000,
    stockStatus: "instock",
    isActive: true,
    isFeatured: false,
    variants: [{ volume: "150ml", shade: null, price: 185000, compareAtPrice: 240000 }],
    images: ["https://images.unsplash.com/photo-1571781926291-c477ebfd024b?w=800&q=80"],
  },
  // ─── Makeup remover ───
  {
    name: "Banila Co Clean It Zero Cleansing Balm",
    slug: "banila-co-clean-it-zero-cleansing-balm",
    categorySlug: "makeup-remover",
    type: "variable",
    status: "published",
    excerpt: "Cleansing balm tan chảy tẩy sạch makeup kể cả mascara waterproof, dịu nhẹ",
    description: "<p>Banila Co Clean It Zero là sản phẩm tẩy trang bán chạy số 1 Hàn Quốc. Kết cấu balm tan chảy như dầu khi tiếp xúc với da, loại bỏ makeup nhanh chóng mà không gây kích ứng.</p>",
    priceMin: 290000,
    priceMax: 480000,
    compareAtPriceMin: null,
    compareAtPriceMax: null,
    stockStatus: "instock",
    isActive: true,
    isFeatured: true,
    variants: [{ volume: "100ml", shade: null, price: 290000 }, { volume: "180ml", shade: null, price: 480000 }],
    images: ["https://images.unsplash.com/photo-1543372939-1ee93e6b5d9d?w=800&q=80"],
  },
  // ─── Sunscreen extra ───
  {
    name: "Skin Aqua Tone Up UV Essence SPF50+ PA++++",
    slug: "skin-aqua-tone-up-uv-essence",
    categorySlug: "sunscreen",
    type: "variable",
    status: "published",
    excerpt: "Kem chống nắng nâng tông da SPF50+ PA++++, kiểm soát bã nhờn suốt ngày",
    description: "<p>Skin Aqua Tone Up UV Essence là kem chống nắng nâng tông da nổi tiếng từ Nhật Bản. Kết cấu essence nhẹ nhàng với màu tím hoa cà giúp trung hòa vàng ố và làm da sáng hơn.</p>",
    priceMin: 220000,
    priceMax: 350000,
    compareAtPriceMin: 280000,
    compareAtPriceMax: null,
    stockStatus: "instock",
    isActive: true,
    isFeatured: false,
    variants: [{ volume: "40g", shade: null, price: 220000, compareAtPrice: 280000 }, { volume: "80g", shade: null, price: 350000 }],
    images: ["https://images.unsplash.com/photo-1556228720-195a672e8a03?w=800&q=80"],
  },
  {
    name: "Round Lab 1025 Dokdo Sunscreen SPF50+ PA++++",
    slug: "round-lab-1025-dokdo-sunscreen",
    categorySlug: "sunscreen",
    type: "simple",
    status: "published",
    excerpt: "Kem chống nắng khoáng Hàn Quốc dưỡng ẩm, không gây nhờn dính",
    description: "<p>Round Lab 1025 Dokdo Sunscreen với nước biển sâu Dokdo giúp cung cấp khoáng chất cho da, chống nắng hiệu quả mà không gây bít tắc lỗ chân lông.</p>",
    priceMin: 350000,
    priceMax: 350000,
    compareAtPriceMin: null,
    compareAtPriceMax: null,
    stockStatus: "instock",
    isActive: true,
    isFeatured: false,
    variants: [{ volume: "50ml", shade: null, price: 350000 }],
    images: ["https://images.unsplash.com/photo-1598440947619-2c35fc9aa908?w=800&q=80"],
  },
  // ─── Mask ───
  {
    name: "Dr. Jart+ Cicapair Tiger Grass Sleeping Mask",
    slug: "dr-jart-cicapair-tiger-grass-sleeping-mask",
    categorySlug: "mask",
    type: "simple",
    status: "published",
    excerpt: "Mặt nạ ngủ rau má phục hồi và làm dịu da đỏ kích ứng qua đêm",
    description: "<p>Dr. Jart+ Cicapair chứa chiết xuất rau má (Centella Asiatica) giúp làm dịu da đỏ, phục hồi da bị kích ứng và cấp ẩm sâu qua đêm.</p>",
    priceMin: 680000,
    priceMax: 680000,
    compareAtPriceMin: 820000,
    compareAtPriceMax: 820000,
    stockStatus: "instock",
    isActive: true,
    isFeatured: false,
    variants: [{ volume: "110ml", shade: null, price: 680000, compareAtPrice: 820000 }],
    images: ["https://images.unsplash.com/photo-1612817288484-6f916006741a?w=800&q=80"],
  },
  {
    name: "Leaders Mediu Derma Relief Real Mask",
    slug: "leaders-mediu-derma-relief-real-mask",
    categorySlug: "mask",
    type: "variable",
    status: "published",
    excerpt: "Mặt nạ giấy y tế Hàn Quốc cấp ẩm tức thì, dịu nhẹ cho da nhạy cảm",
    description: "<p>Leaders Mediu Derma Relief Real Mask sử dụng chất liệu giấy y tế cao cấp, chứa 30ml essence dưỡng ẩm giúp phục hồi da khô và kích ứng.</p>",
    priceMin: 45000,
    priceMax: 350000,
    compareAtPriceMin: null,
    compareAtPriceMax: null,
    stockStatus: "instock",
    isActive: true,
    isFeatured: false,
    variants: [{ volume: "1 miếng", shade: null, price: 45000 }, { volume: "10 miếng", shade: null, price: 350000 }],
    images: ["https://images.unsplash.com/photo-1619451683756-8e3c26e7a07c?w=800&q=80"],
  },
  // ─── Foundation / Cushion ───
  {
    name: "IOPE Air Cushion Cover SPF50+ PA+++",
    slug: "iope-air-cushion-cover",
    categorySlug: "foundation",
    type: "variable",
    status: "published",
    excerpt: "Cushion trang điểm nền mịn, che phủ tốt và bảo vệ da khỏi UV",
    description: "<p>IOPE Air Cushion Cover với công nghệ Air Fit giúp tán đều sản phẩm tự nhiên, che phủ tốt các khuyết điểm và bảo vệ da khỏi tia UV với SPF50+ PA+++.</p>",
    priceMin: 750000,
    priceMax: 750000,
    compareAtPriceMin: null,
    compareAtPriceMax: null,
    stockStatus: "instock",
    isActive: true,
    isFeatured: false,
    variants: [
      { volume: "15g + refill", shade: "21C Natural Beige", price: 750000 },
      { volume: "15g + refill", shade: "23W Sand Beige", price: 750000 },
      { volume: "15g + refill", shade: "25N Honey Beige", price: 750000 },
    ],
    images: ["https://images.unsplash.com/photo-1596462502278-27bfdc403348?w=800&q=80"],
  },
  {
    name: "Missha M Perfect Cover BB Cream SPF42 PA+++",
    slug: "missha-m-perfect-cover-bb-cream",
    categorySlug: "foundation",
    type: "variable",
    status: "published",
    excerpt: "BB Cream che phủ hoàn hảo, đa chức năng thay thế nhiều bước skincare",
    description: "<p>Missha M Perfect Cover BB Cream là BB cream bán chạy toàn cầu. Che phủ tốt, dưỡng ẩm và bảo vệ da khỏi UV trong một bước.</p>",
    priceMin: 280000,
    priceMax: 280000,
    compareAtPriceMin: 350000,
    compareAtPriceMax: 350000,
    stockStatus: "instock",
    isActive: true,
    isFeatured: false,
    variants: [
      { volume: "50ml", shade: "#21 Light Beige", price: 280000, compareAtPrice: 350000 },
      { volume: "50ml", shade: "#23 Natural Beige", price: 280000, compareAtPrice: 350000 },
      { volume: "50ml", shade: "#27 Honey Beige", price: 280000, compareAtPrice: 350000 },
    ],
    images: ["https://images.unsplash.com/photo-1522335789203-aabd1fc54bc9?w=800&q=80"],
  },
  // ─── Bronzer / Contour ───
  {
    name: "NARS Laguna Bronzer",
    slug: "nars-laguna-bronzer",
    categorySlug: "bronzer",
    type: "simple",
    status: "published",
    excerpt: "Phấn bronze huyền thoại tạo khối và làm rạng rỡ làn da tự nhiên",
    description: "<p>NARS Laguna Bronzer là phấn bronze bán chạy nhất của NARS, tạo nên màu da rám nắng tự nhiên và khỏe khoắn. Kết cấu mịn, dễ tán và bền màu cả ngày.</p>",
    priceMin: 890000,
    priceMax: 890000,
    compareAtPriceMin: null,
    compareAtPriceMax: null,
    stockStatus: "instock",
    isActive: true,
    isFeatured: false,
    variants: [{ volume: "8g", shade: null, price: 890000 }],
    images: ["https://images.unsplash.com/photo-1599566150163-29194dcaad36?w=800&q=80"],
  },
  {
    name: "Anastasia Beverly Hills Contour Kit",
    slug: "anastasia-beverly-hills-contour-kit",
    categorySlug: "bronzer",
    type: "variable",
    status: "published",
    excerpt: "Bộ kit tạo khối 6 màu chuyên nghiệp, phù hợp mọi tông da",
    description: "<p>Anastasia Beverly Hills Contour Kit gồm 3 màu highlight và 3 màu contour giúp tạo xương gò má, thu nhỏ mũi và làm nổi bật khuôn mặt như chuyên nghiệp.</p>",
    priceMin: 990000,
    priceMax: 990000,
    compareAtPriceMin: null,
    compareAtPriceMax: null,
    stockStatus: "instock",
    isActive: true,
    isFeatured: false,
    variants: [
      { volume: "1 set", shade: "Light-Medium", price: 990000 },
      { volume: "1 set", shade: "Medium-Tan", price: 990000 },
    ],
    images: ["https://images.unsplash.com/photo-1512207736890-6ffed8a84e8d?w=800&q=80"],
  },
  // ─── Blush extra ───
  {
    name: "Charlotte Tilbury Cheek to Chic Blush",
    slug: "charlotte-tilbury-cheek-to-chic-blush",
    categorySlug: "blush",
    type: "variable",
    status: "published",
    excerpt: "Phấn má 2 tầng đặc trưng Charlotte Tilbury, sắc hồng quyến rũ lâu trôi",
    description: "<p>Charlotte Tilbury Cheek to Chic Blush với thiết kế hai tầng — highlight và blush — giúp tạo nên làn da căng mọng và rạng rỡ. Kết cấu mịn nhuyễn, bền màu 8+ giờ.</p>",
    priceMin: 1150000,
    priceMax: 1150000,
    compareAtPriceMin: null,
    compareAtPriceMax: null,
    stockStatus: "instock",
    isActive: true,
    isFeatured: false,
    variants: [
      { volume: "8g", shade: "Love Glow (Pink)", price: 1150000 },
      { volume: "8g", shade: "Pillow Talk (Nude Pink)", price: 1150000 },
    ],
    images: ["https://images.unsplash.com/photo-1599058917215-8f0d8fcbc3d9?w=800&q=80"],
  },
  // ─── Lipstick extra ───
  {
    name: "3CE Velvet Lip Tint",
    slug: "3ce-velvet-lip-tint",
    categorySlug: "lipstick",
    type: "variable",
    status: "published",
    excerpt: "Son tint nhung mịn bám màu cả ngày, hơn 30 sắc màu đa dạng",
    description: "<p>3CE Velvet Lip Tint nổi tiếng với kết cấu mịn như nhung, bám màu tốt và không gây khô môi. Phù hợp dùng hàng ngày và đi tiệc.</p>",
    priceMin: 280000,
    priceMax: 280000,
    compareAtPriceMin: null,
    compareAtPriceMax: null,
    stockStatus: "instock",
    isActive: true,
    isFeatured: true,
    variants: [
      { volume: "4g", shade: "Reddish", price: 280000 },
      { volume: "4g", shade: "Mauveful", price: 280000 },
      { volume: "4g", shade: "Dry Fig", price: 280000 },
      { volume: "4g", shade: "Over Dose", price: 280000 },
    ],
    images: ["https://images.unsplash.com/photo-1586495777744-4e6232bf4c2c?w=800&q=80"],
  },
  {
    name: "YSL Rouge Pur Couture Satin Lipstick",
    slug: "ysl-rouge-pur-couture-satin-lipstick",
    categorySlug: "lipstick",
    type: "variable",
    status: "published",
    excerpt: "Son môi Yves Saint Laurent sang trọng, satin bóng mượt kinh điển",
    description: "<p>YSL Rouge Pur Couture là biểu tượng son môi thời trang cao cấp. Kết cấu satin mềm mại, màu sắc phong phú và vỏ hộp vàng ánh kim đặc trưng.</p>",
    priceMin: 890000,
    priceMax: 890000,
    compareAtPriceMin: null,
    compareAtPriceMax: null,
    stockStatus: "instock",
    isActive: true,
    isFeatured: true,
    variants: [
      { volume: "3.8g", shade: "01 Le Rouge", price: 890000 },
      { volume: "3.8g", shade: "74 Rose Intuitu", price: 890000 },
      { volume: "3.8g", shade: "06 Nude Couture", price: 890000 },
    ],
    images: ["https://images.unsplash.com/photo-1567636783590-ec4f5f17b4a0?w=800&q=80"],
  },
  // ─── Eyebrow ───
  {
    name: "Anastasia Beverly Hills Brow Wiz Micro-Pencil",
    slug: "anastasia-bh-brow-wiz-micro-pencil",
    categorySlug: "eyebrow",
    type: "variable",
    status: "published",
    excerpt: "Chì kẻ mày siêu mảnh, đầu bút 0.085mm tạo nét tự nhiên như tóc thật",
    description: "<p>Anastasia Beverly Hills Brow Wiz là chì kẻ mày được chuyên gia makeup thế giới tin dùng. Đầu bút cực mảnh tạo nét sợi tự nhiên, kèm cọ chải mày phía sau để tạo form hoàn hảo.</p>",
    priceMin: 680000,
    priceMax: 680000,
    compareAtPriceMin: null,
    compareAtPriceMax: null,
    stockStatus: "instock",
    isActive: true,
    isFeatured: false,
    variants: [
      { volume: "0.085g", shade: "Soft Brown", price: 680000 },
      { volume: "0.085g", shade: "Dark Brown", price: 680000 },
      { volume: "0.085g", shade: "Brunette", price: 680000 },
      { volume: "0.085g", shade: "Ebony", price: 680000 },
    ],
    images: ["https://images.unsplash.com/photo-1515411060718-6b4b1f4e2f6b?w=800&q=80"],
  },
  {
    name: "Etude House Drawing Eye Brow",
    slug: "etude-house-drawing-eye-brow",
    categorySlug: "eyebrow",
    type: "variable",
    status: "published",
    excerpt: "Chì kẻ mày Hàn Quốc bán chạy, đầu chì cứng dễ vẽ nét sắc nét",
    description: "<p>Etude House Drawing Eye Brow là chì kẻ mày bán chạy nhất Hàn Quốc, với đầu chì cứng vừa phải giúp vẽ nét sắc nét. Kèm bàn chải mày phía sau để blend tự nhiên.</p>",
    priceMin: 65000,
    priceMax: 65000,
    compareAtPriceMin: 85000,
    compareAtPriceMax: 85000,
    stockStatus: "instock",
    isActive: true,
    isFeatured: false,
    variants: [
      { volume: "0.25g", shade: "#01 Black", price: 65000, compareAtPrice: 85000 },
      { volume: "0.25g", shade: "#02 Dark Brown", price: 65000, compareAtPrice: 85000 },
      { volume: "0.25g", shade: "#04 Natural Brown", price: 65000, compareAtPrice: 85000 },
    ],
    images: ["https://images.unsplash.com/photo-1512207736890-6ffed8a84e8d?w=800&q=80"],
  },
  // ─── Eyeliner extra ───
  {
    name: "Clio Kill Black Waterproof Liner",
    slug: "clio-kill-black-waterproof-liner",
    categorySlug: "eye-liner",
    type: "simple",
    status: "published",
    excerpt: "Kẻ mắt bút dạ không thấm nước, đen sâu bền suốt 24 giờ",
    description: "<p>Clio Kill Black Waterproof Liner nổi tiếng với khả năng bền màu đến 24 giờ, không lem khi tiếp xúc với nước và mồ hôi. Đầu bút mảnh chính xác cho nét liner hoàn hảo.</p>",
    priceMin: 195000,
    priceMax: 195000,
    compareAtPriceMin: 260000,
    compareAtPriceMax: 260000,
    stockStatus: "instock",
    isActive: true,
    isFeatured: false,
    variants: [{ volume: "0.55g", shade: "Black", price: 195000, compareAtPrice: 260000 }],
    images: ["https://images.unsplash.com/photo-1599566150163-29194dcaad36?w=800&q=80"],
  },
  // ─── Mascara extra ───
  {
    name: "L'Oreal Paris Voluminous Lash Paradise Mascara",
    slug: "loreal-paris-voluminous-lash-paradise-mascara",
    categorySlug: "mascara",
    type: "variable",
    status: "published",
    excerpt: "Mascara làm dày mi vượt trội, cọ xòe hình quạt tạo hiệu ứng mi búp bê",
    description: "<p>L'Oreal Lash Paradise Mascara với cọ dày đặc 200 sợi mang lại mi dày, dài và cong vút. Công thức không kem mà không làm mi dính vón.</p>",
    priceMin: 190000,
    priceMax: 190000,
    compareAtPriceMin: 250000,
    compareAtPriceMax: 250000,
    stockStatus: "instock",
    isActive: true,
    isFeatured: false,
    variants: [
      { volume: "6.4ml", shade: "Blackest Black", price: 190000, compareAtPrice: 250000 },
      { volume: "6.4ml", shade: "Brownish Black", price: 190000, compareAtPrice: 250000 },
    ],
    images: ["https://images.unsplash.com/photo-1512207736890-6ffed8a84e8d?w=800&q=80"],
  },
  // ─── Concealer extra ───
  {
    name: "Too Faced Born This Way Naturally Radiant Concealer",
    slug: "too-faced-born-this-way-concealer",
    categorySlug: "concealer",
    type: "variable",
    status: "published",
    excerpt: "Che khuyết điểm dưỡng da với Alpine Rose và Coconut Water, che phủ nhẹ nhàng",
    description: "<p>Too Faced Born This Way Concealer mang lại lớp che phủ tự nhiên mà không bột. Thành phần Alpine Rose và Coconut Water dưỡng ẩm da, che đi quầng thâm và khuyết điểm.</p>",
    priceMin: 850000,
    priceMax: 850000,
    compareAtPriceMin: null,
    compareAtPriceMax: null,
    stockStatus: "instock",
    isActive: true,
    isFeatured: false,
    variants: [
      { volume: "5ml", shade: "Fair Beige", price: 850000 },
      { volume: "5ml", shade: "Light Beige", price: 850000 },
      { volume: "5ml", shade: "Medium Beige", price: 850000 },
    ],
    images: ["https://images.unsplash.com/photo-1596462502278-27bfdc403348?w=800&q=80"],
  },
  // ─── Powder extra ───
  {
    name: "Laura Mercier Translucent Loose Setting Powder",
    slug: "laura-mercier-translucent-loose-setting-powder",
    categorySlug: "powder",
    type: "variable",
    status: "published",
    excerpt: "Phấn phủ bột mịn huyền thoại giúp khoá trang điểm và kiểm soát bóng nhờn",
    description: "<p>Laura Mercier Translucent Loose Setting Powder là sản phẩm yêu thích của mọi makeup artist. Phấn bột siêu mịn giúp khoá lớp trang điểm lâu trôi, tạo lớp finish matte mịn không bột.</p>",
    priceMin: 1290000,
    priceMax: 1790000,
    compareAtPriceMin: null,
    compareAtPriceMax: null,
    stockStatus: "instock",
    isActive: true,
    isFeatured: false,
    variants: [
      { volume: "29g", shade: "Translucent", price: 1290000 },
      { volume: "29g", shade: "Translucent Medium Deep", price: 1290000 },
      { volume: "29g + mini set", shade: "Gift Set", price: 1790000 },
    ],
    images: ["https://images.unsplash.com/photo-1612277796668-459005e1ad9f?w=800&q=80"],
  },
  // ─── Accessories extra ───
  {
    name: "Sigma Beauty 3DHD Kabuki Brush",
    slug: "sigma-beauty-3dhd-kabuki-brush",
    categorySlug: "accessories",
    type: "simple",
    status: "published",
    excerpt: "Cọ kabuki cao cấp tán nền và phấn phủ hoàn hảo, sợi lông mềm mịn",
    description: "<p>Sigma 3DHD Kabuki Brush với sợi lông Sigmax® siêu mịn và đầu cọ tròn độc đáo giúp tán kem nền, BB cream và phấn phủ một cách hoàn hảo.</p>",
    priceMin: 650000,
    priceMax: 650000,
    compareAtPriceMin: null,
    compareAtPriceMax: null,
    stockStatus: "instock",
    isActive: true,
    isFeatured: false,
    variants: [{ volume: "1 pcs", shade: null, price: 650000 }],
    images: ["https://images.unsplash.com/photo-1542834369-f10ebf06d3cb?w=800&q=80"],
  },
  // ─── Additional sample products to expand seed (makeup & skincare) ───
  {
    name: "Thayers Witch Hazel Toner Rose Petal",
    slug: "thayers-witch-hazel-toner-rose-petal",
    categorySlug: "toner",
    type: "variable",
    status: "published",
    excerpt: "Toner dịu nhẹ với nước hoa hồng, cân bằng da và thu nhỏ lỗ chân lông",
    description: "<p>Thayers Witch Hazel Toner — cân bằng độ pH và làm dịu làn da với chiết xuất hoa hồng.</p>",
    priceMin: 180000,
    priceMax: 320000,
    compareAtPriceMin: null,
    compareAtPriceMax: null,
    stockStatus: "instock",
    isActive: true,
    isFeatured: false,
    variants: [{ volume: "118ml", shade: null, price: 180000 }, { volume: "355ml", shade: null, price: 320000 }],
    images: ["https://images.unsplash.com/photo-1580281657529-7caa1ad2d2c6?w=800&q=80"],
  },
  {
    name: "Innisfree Green Tea Cleansing Oil",
    slug: "innisfree-green-tea-cleansing-oil",
    categorySlug: "makeup-remover",
    type: "variable",
    status: "published",
    excerpt: "Dầu tẩy trang nhẹ nhàng, làm sạch sâu nhưng không làm khô da",
    description: "<p>Dầu tẩy trang Innisfree với chiết xuất trà xanh giúp loại bỏ lớp make-up và bụi bẩn mà vẫn giữ ẩm cho da.</p>",
    priceMin: 210000,
    priceMax: 420000,
    compareAtPriceMin: null,
    compareAtPriceMax: null,
    stockStatus: "instock",
    isActive: true,
    isFeatured: false,
    variants: [{ volume: "150ml", shade: null, price: 210000 }, { volume: "300ml", shade: null, price: 420000 }],
    images: ["https://images.unsplash.com/photo-1543372939-1ee93e6b5d9d?w=800&q=80"],
  },
  {
    name: "Kiehl's Ultra Facial Cream",
    slug: "kiehls-ultra-facial-cream",
    categorySlug: "moisturizer",
    type: "variable",
    status: "published",
    excerpt: "Kem dưỡng ẩm nhẹ, phù hợp mọi loại da, cấp ẩm cả ngày",
    description: "<p>Kiehl's Ultra Facial Cream cung cấp độ ẩm sâu và cân bằng da, phù hợp cả da thường và da khô.</p>",
    priceMin: 420000,
    priceMax: 850000,
    compareAtPriceMin: null,
    compareAtPriceMax: null,
    stockStatus: "instock",
    isActive: true,
    isFeatured: true,
    variants: [{ volume: "50ml", shade: null, price: 420000 }, { volume: "125ml", shade: null, price: 850000 }],
    images: ["https://images.unsplash.com/photo-1542314831-068cd1dbfeeb?w=800&q=80"],
  },
  {
    name: "Maybelline Fit Me Matte + Poreless Powder",
    slug: "maybelline-fit-me-matte-powder",
    categorySlug: "powder",
    type: "variable",
    status: "published",
    excerpt: "Phấn phủ mịn, kiểm soát dầu và che lỗ chân lông hiệu quả",
    description: "<p>Phấn phủ Maybelline Fit Me giúp lớp nền mịn màng và lâu trôi, thích hợp da dầu/hỗn hợp.</p>",
    priceMin: 150000,
    priceMax: 150000,
    compareAtPriceMin: null,
    compareAtPriceMax: null,
    stockStatus: "instock",
    isActive: true,
    isFeatured: false,
    variants: [{ volume: "9g", shade: "Natural Beige", price: 150000 }, { volume: "9g", shade: "Classic Tan", price: 150000 }],
    images: ["https://images.unsplash.com/photo-1612277796668-459005e1ad9f?w=800&q=80"],
  },
  {
    name: "Huda Beauty Obsessions Blush Palette",
    slug: "huda-beauty-obsessions-blush-palette",
    categorySlug: "blush",
    type: "simple",
    status: "published",
    excerpt: "Palette phấn má với tông màu Đỏ - Hồng - Cam, kết cấu mịn", 
    description: "<p>Palette nhỏ gọn, dễ dùng cho nhiều tông da.</p>",
    priceMin: 450000,
    priceMax: 450000,
    compareAtPriceMin: null,
    compareAtPriceMax: null,
    stockStatus: "instock",
    isActive: true,
    isFeatured: false,
    variants: [{ volume: "1 set", shade: null, price: 450000 }],
    images: ["https://images.unsplash.com/photo-1599058917215-8f0d8fcbc3d9?w=800&q=80"],
  },
  {
    name: "Revlon Kiss Cushion Lip Tint",
    slug: "revlon-kiss-cushion-lip-tint",
    categorySlug: "lipstick",
    type: "variable",
    status: "published",
    excerpt: "Son tint gối mới mịn, bám màu và dưỡng môi nhẹ",
    description: "<p>Son dạng cushion dễ tán, finish mềm mại, phù hợp dùng hằng ngày.</p>",
    priceMin: 199000,
    priceMax: 199000,
    compareAtPriceMin: null,
    compareAtPriceMax: null,
    stockStatus: "instock",
    isActive: true,
    isFeatured: false,
    variants: [{ volume: "4g", shade: "01 Bare", price: 199000 }, { volume: "4g", shade: "03 Rose", price: 199000 }],
    images: ["https://images.unsplash.com/photo-1567636783590-ec4f5f17b4a0?w=800&q=80"],
  },
  {
    name: "NYX Professional Makeup Epic Ink Liner",
    slug: "nyx-epic-ink-liner",
    categorySlug: "eye-liner",
    type: "simple",
    status: "published",
    excerpt: "Kẻ mắt dạng bút chống lem, mực đen sâu", 
    description: "<p>Đầu bút mảnh, dễ vẽ line mảnh hoặc đậm theo ý muốn.</p>",
    priceMin: 189000,
    priceMax: 189000,
    compareAtPriceMin: null,
    compareAtPriceMax: null,
    stockStatus: "instock",
    isActive: true,
    isFeatured: false,
    variants: [{ volume: "1.2ml", shade: "Black", price: 189000 }],
    images: ["https://images.unsplash.com/photo-1515411060718-6b4b1f4e2f6b?w=800&q=80"],
  },
  {
    name: "Benefit They're Real! Mascara",
    slug: "benefit-theyre-real-mascara",
    categorySlug: "mascara",
    type: "simple",
    status: "published",
    excerpt: "Mascara dày mi, tạo độ cong và giữ nếp tốt",
    description: "<p>Đầu chải đặc biệt giúp tách mi, tạo độ dài và độ dày mà không vón cục.</p>",
    priceMin: 420000,
    priceMax: 420000,
    compareAtPriceMin: null,
    compareAtPriceMax: null,
    stockStatus: "instock",
    isActive: true,
    isFeatured: false,
    variants: [{ volume: "8g", shade: "Black", price: 420000 }],
    images: ["https://images.unsplash.com/photo-1599566150163-29194dcaad36?w=800&q=80"],
  },
  {
    name: "Real Techniques Miracle Complexion Sponge",
    slug: "real-techniques-miracle-sponge",
    categorySlug: "accessories",
    type: "simple",
    status: "published",
    excerpt: "Mút tán nền mềm mại, nâng tông makeup tự nhiên",
    description: "<p>Phù hợp để tán kem nền, che khuyết điểm và cream products.</p>",
    priceMin: 129000,
    priceMax: 129000,
    compareAtPriceMin: null,
    compareAtPriceMax: null,
    stockStatus: "instock",
    isActive: true,
    isFeatured: false,
    variants: [{ volume: "1 pc", shade: null, price: 129000 }],
    images: ["https://images.unsplash.com/photo-1542834369-f10ebf06d3cb?w=800&q=80"],
  },
  {
    name: "Laneige Lip Sleeping Mask",
    slug: "laneige-lip-sleeping-mask",
    categorySlug: "accessories",
    type: "simple",
    status: "published",
    excerpt: "Mặt nạ môi dưỡng ẩm chuyên sâu cho môi mềm mượt",
    description: "<p>Sản phẩm dưỡng môi bán chạy, dùng qua đêm để phục hồi môi khô nứt.</p>",
    priceMin: 220000,
    priceMax: 220000,
    compareAtPriceMin: null,
    compareAtPriceMax: null,
    stockStatus: "instock",
    isActive: true,
    isFeatured: false,
    variants: [{ volume: "20g", shade: null, price: 220000 }],
    images: ["https://images.unsplash.com/photo-1589987601840-5d1b6b4f3a5c?w=800&q=80"],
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

      const cmp = (v as any).compareAtPrice != null ? BigInt((v as any).compareAtPrice) : null;
      await prisma.productVariant.create({
        data: {
          productId: product.id,
          title,
          optionValues: JSON.stringify(optionValues),
          price: BigInt(v.price),
          compareAtPrice: cmp,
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

  // Create sample coupons
  console.log("🏷️  Creating sample coupons...");
  await prisma.coupon.deleteMany();
  await prisma.coupon.createMany({
    data: [
      {
        code: "LUMI10",
        name: "Giảm 10% cho đơn hàng đầu tiên",
        description: "Áp dụng cho tất cả sản phẩm, không giới hạn thương hiệu.",
        type: "percent",
        value: BigInt(1000), // 10% × 100 = 1000
        minSubtotal: BigInt(200000),
        maxDiscount: BigInt(200000),
        isActive: true,
        startsAt: null,
        endsAt: new Date(Date.now() + 90 * 24 * 60 * 60 * 1000), // 90 ngày
      },
      {
        code: "MAKEUP20",
        name: "Giảm 20% sản phẩm trang điểm",
        description: "Dành cho tất cả sản phẩm trang điểm trong cửa hàng.",
        type: "percent",
        value: BigInt(2000), // 20%
        minSubtotal: BigInt(500000),
        maxDiscount: BigInt(300000),
        isActive: true,
        startsAt: null,
        endsAt: new Date(Date.now() + 60 * 24 * 60 * 60 * 1000), // 60 ngày
      },
      {
        code: "FREESHIP",
        name: "Miễn phí vận chuyển",
        description: "Miễn phí toàn bộ phí vận chuyển, áp dụng cho mọi đơn hàng.",
        type: "fixed",
        value: BigInt(50000),
        minSubtotal: BigInt(300000),
        maxDiscount: null,
        isActive: true,
        startsAt: null,
        endsAt: null, // Không giới hạn
      },
      {
        code: "SKINCARE15",
        name: "Giảm 15% chăm sóc da",
        description: "Áp dụng cho danh mục Skincare, Serum, Toner.",
        type: "percent",
        value: BigInt(1500), // 15%
        minSubtotal: BigInt(400000),
        maxDiscount: BigInt(250000),
        isActive: true,
        startsAt: null,
        endsAt: new Date(Date.now() + 45 * 24 * 60 * 60 * 1000), // 45 ngày
      },
      {
        code: "LUMIFLASH",
        name: "Flash Sale — Giảm 100.000đ",
        description: "Ưu đãi có giới hạn, áp dụng cho đơn từ 700.000đ.",
        type: "fixed",
        value: BigInt(100000),
        minSubtotal: BigInt(700000),
        maxDiscount: null,
        isActive: true,
        startsAt: null,
        endsAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000), // 7 ngày
      },
      {
        code: "WELCOME50",
        name: "Chào mừng khách mới — Giảm 50.000đ",
        description: "Dành cho khách hàng đăng ký lần đầu.",
        type: "fixed",
        value: BigInt(50000),
        minSubtotal: BigInt(200000),
        maxDiscount: null,
        isActive: true,
        startsAt: null,
        endsAt: null,
      },
      {
        code: "OLDCODE",
        name: "Mã hết hạn (test)",
        description: "Mã giảm giá đã hết hạn, dùng để test validation.",
        type: "percent",
        value: BigInt(500), // 5%
        minSubtotal: null,
        maxDiscount: null,
        isActive: false,
        startsAt: null,
        endsAt: new Date(Date.now() - 24 * 60 * 60 * 1000), // Hôm qua
      },
    ],
  });
  console.log("   7 sample coupons created.\n");

  console.log("✅ Seed completed successfully!");
  console.log("\n📊 Summary:");
  console.log(`   • ${categories.length} categories`);
  console.log(`   • ${productCount} products (48 sản phẩm mỹ phẩm)`);
  console.log(`   • ${variantCount} variants`);
  console.log(`   • ${imageCount} images`);
  console.log(`   • 4 banners`);
  console.log(`   • 12 settings`);
  console.log(`   • 7 mã giảm giá mẫu (LUMI10, MAKEUP20, FREESHIP, SKINCARE15, LUMIFLASH, WELCOME50, OLDCODE)`);
}

main()
  .catch((e) => {
    console.error("❌ Seed failed:", e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
