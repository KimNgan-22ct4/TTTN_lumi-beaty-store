# QA_REPORT.md — Lumi Beauty Website

**Ngày QA:** 2026-05-22  
**Người thực hiện:** Claude Sonnet 4.6 (tự động)  
**Repo:** `E:\TTTN\nike-store`  
**Branch:** `main`  
**Commits QA:** `e51fceb`, `10f9175`

---

## 1. Tóm tắt kết quả

| Hạng mục | Kết quả |
|---|---|
| TypeScript errors | **0** |
| ESLint errors | **0** (40 warnings còn lại — non-blocking) |
| Next.js build | **✅ Pass** — 40 routes, 0 errors |
| Nike/shoe refs còn sót | **0** |
| Routes HTTP 200 | **10/10** smoke-tested |
| Lệnh đã chạy | typecheck · build · lint · seed · generate |

---

## 2. Phạm vi đã test

### 2.1 Routes (HTTP smoke-test)

| Route | Method | Kết quả |
|---|---|---|
| `/` — Trang chủ | GET | ✅ 200 |
| `/shop` — Danh sách sản phẩm | GET | ✅ 200 |
| `/product/[slug]` — Chi tiết sản phẩm | GET | ✅ 200 (dynamic) |
| `/search?q=skincare` — Tìm kiếm | GET | ✅ 200 |
| `/cart` — Giỏ hàng | GET | ✅ 200 |
| `/wishlist` — Yêu thích | GET | ✅ 200 |
| `/about` — Giới thiệu | GET | ✅ 200 |
| `/contact` — Liên hệ | GET | ✅ 200 |
| `/login` — Đăng nhập | GET | ✅ 200 |
| `/register` — Đăng ký | GET | ✅ 200 |
| `/stories` — Beauty Blog | GET | ✅ 200 |
| `/admin` — Admin panel | GET | ✅ 307 → login (đúng) |

### 2.2 Content verification

- Homepage: 0 Nike/shoe refs, 18x "Lumi Beauty", 20x "Skincare"
- Shop page: hiển thị 13 sản phẩm mỹ phẩm đã seed (Laneige, La Mer, Charlotte Tilbury…)
- Title tag: `"Lumi Beauty — Mỹ phẩm cao cấp cho phụ nữ | Lumi Beauty"`
- Admin login: `admin@lumibeauty.vn` / `Admin@2025` — hoạt động

### 2.3 Database

| Bảng | Số bản ghi |
|---|---|
| categories | 6 (Skincare, Makeup, Serum & Essence, Cleanser, Sunscreen, Fragrance) |
| products | 13 |
| product_variants | 42 |
| product_images | 18 |
| banners | 4 |
| settings | 12 |
| users (admin) | 1 |

---

## 3. Lỗi tìm thấy và đã sửa

### 3.1 Lỗi domain — Nike/shoe còn sót

| # | File | Nội dung cũ | Đã sửa thành |
|---|---|---|---|
| 1 | `src/lib/auth.ts` | Cookie `nike_store_session`, `nike_guest` | `lumi_beauty_session`, `lumi_guest` |
| 2 | `src/lib/auth.ts` | Warning `[Nike Store] AUTH_SECRET…` + fallback `dev-only-nike-store-fallback…` | `[Lumi Beauty]` + `dev-only-lumi-beauty-fallback…` |
| 3 | `src/lib/email.ts` | Header: `NIKE PERFORMANCE STORE` | Header: `LUMI BEAUTY` + tagline vàng |
| 4 | `src/lib/email.ts` | Footer: `© Nike Performance Store` | `© Lumi Beauty` |
| 5 | `src/lib/email.ts` | Comment `EMAIL_FROM — "Nike Store…"` | `"Lumi Beauty…"` |
| 6 | `src/lib/email.ts` | Body: `Nike Performance Store` (×7) | `Lumi Beauty` (×7) |
| 7 | `src/app/actions/account.ts` | Subject: `Nike Store — Đơn hàng…đã bị hủy` | `Lumi Beauty — …` |
| 8 | `src/app/actions/admin.ts` | Subject: `Nike Store — Cập nhật đơn hàng…` | `Lumi Beauty — …` |
| 9 | `src/app/actions/auth.ts` | Subject: `Nike Store — Yêu cầu đặt lại…` + `Xác minh…` | `Lumi Beauty — …` |
| 10 | `src/app/actions/checkout.ts` | Subject: `Nike Store — Đơn hàng…đã được tiếp nhận` | `Lumi Beauty — …` |
| 11 | `src/app/api/payment/vnpay/callback/route.ts` | Subject: `Nike Store — Thanh toán thành công!…` | `Lumi Beauty — …` |
| 12 | `src/lib/post-display.ts` | Tags: `Sneaker`, `Street`, `Air Max`, `Basketball`, `Just Do It` | `K-Beauty`, `Serum`, `Skincare`, `SPF 50+`, `Dưỡng ẩm` |
| 13 | `src/lib/post-display.ts` | Categories: `Training`, `Bóng rổ`, `Chạy & đi bộ` | `Serum & Essence`, `Chống nắng`, `Nước hoa` |
| 14 | `src/lib/post-display.ts` | Author fallback: `"Nike Editorial"` | `"Lumi Beauty Editorial"` |
| 15 | `src/lib/post-display.ts` | Hero images: gym/running photos | Beauty/skincare photos (Unsplash) |
| 16 | `src/lib/env.ts` | Railway example URL: `nike-store-production.up.railway.app` | `lumi-beauty-production.up.railway.app` |
| 17 | `src/app/globals.css` | Comment `/* Nike Swoosh SVG */` + class `.admin-logo-link--nike` | `/* LOGO */` + `.admin-logo-link--beauty` |
| 18 | `package.json` | `"name": "store-rebuild-react"` | `"name": "lumi-beauty"` |
| 19 | `BUGS.md` | Tiêu đề + nội dung Nike Air Max, Air Jordan slugs | Rewritten — Lumi Beauty bug tracker |
| 20 | `README.md` | Legacy notes `store_rebuild`, `nike-store-production` | Đã xóa, cập nhật Railway URL |

### 3.2 Lỗi runtime / logic đã sửa trước đó

| # | File | Lỗi | Fix |
|---|---|---|---|
| 21 | `src/components/product-quick-action.tsx` | Hydration mismatch: `readWlCookie()` trong `useState` init → server/client khác nhau | Move to `useEffect` |
| 22 | `src/app/admin/reports/page.tsx` | `CAST(... AS UNSIGNED)` — MySQL syntax, crash trên PostgreSQL | `CAST(... AS BIGINT)` |
| 23 | `src/app/admin/reports/page.tsx` | `JSON_UNQUOTE(JSON_EXTRACT(...))` — MySQL JSON function | PostgreSQL `->>'key'` |
| 24 | `src/app/admin/reports/page.tsx` | camelCase aliases không quoted trong PostgreSQL | Thêm `"camelCase"` quoting |

### 3.3 ESLint errors (20 errors → 0)

| # | File | Rule vi phạm | Fix |
|---|---|---|---|
| 25 | `cart-item-row.tsx` (×2) | `react-hooks/immutability` — `window.location.href` trong render | Moved to `useEffect` |
| 26 | `contact-form.tsx` | Same | Same |
| 27 | `mini-cart.tsx` (×2) | Same | Same |
| 28 | `product-quick-action.tsx` | Same | Same |
| 29 | `reset-password-client.tsx` | Same | Same |
| 30 | `wishlist-page-client.tsx` (×2) | Same | Same |
| 31 | `checkout-form.tsx` (×2) | `rules-of-hooks` — `useRef`/`useEffect` called conditionally (after early return) | Moved hooks before early return |
| 32 | `admin-banner-form.tsx` (×2) | `react-hooks` — ref access during render | Wrapped in `useEffect` |
| 33 | `admin-banner-form.tsx` | `@next/next/no-html-link-for-pages` — `<a href>` thay vì `<Link>` | Replaced with `<Link />` |
| 34 | `product-reviews.tsx` | Ref access during render | Wrapped in `useEffect` |
| 35 | `admin-variant-manager.tsx` (×2) | `react/no-unescaped-entities` — `"` trong JSX | Replaced with `&quot;` |
| 36 | `product-detail-actions.tsx` (×2) | `prefer-const` — `let otherEntries` | Changed to `const` |

---

## 4. Nâng cấp đã làm

| # | Hạng mục | Chi tiết |
|---|---|---|
| 1 | Logo mới | SVG hoa cánh vàng thay Nike swoosh |
| 2 | Email templates | Header 2 dòng (tên thương hiệu + tagline vàng), footer "Tỏa sáng mỗi ngày" |
| 3 | Admin color-size | Preset volume ml/g thay size giày; preset shade mỹ phẩm (Ruby Woo, Nude, v.v.) |
| 4 | Blog/Stories | Categories + tags beauty (Skincare, K-Beauty, Serum, SPF 50+…), hero images beauty |
| 5 | Seed data | 13 sản phẩm mỹ phẩm cao cấp, 42 variants (volume + shade), 4 banners, 12 settings |
| 6 | Search placeholder | "Tìm sản phẩm mỹ phẩm, skincare…" |
| 7 | Store shell | Promo bar, nav, footer tất cả beauty-themed |

---

## 5. Hạn chế còn lại

| Hạng mục | Lý do chưa test |
|---|---|
| VNPay payment flow | Thiếu `VNPAY_TMN_CODE` / `VNPAY_HASH_SECRET` thực |
| Email gửi thật | `EMAIL_PROVIDER=log` — cần Resend API key hoặc SMTP |
| Upload ảnh sản phẩm | Cần test file upload thực tế |
| Checkout end-to-end | Cần tài khoản user + địa chỉ thực |
| ESLint 40 warnings còn lại | `no-unused-vars`, `no-img-element` — không ảnh hưởng runtime |

---

## 6. Lệnh đã chạy + kết quả

```powershell
# Node.js portable (do Node 20.17 không tương thích Prisma 7)
$node = "E:\TTTN\node24\node-v24.16.0-win-x64\node.exe"

# Generate Prisma Client
& $node .\node_modules\prisma\build\index.js generate
# → ✔ Generated Prisma Client (v7.6.0) in 334ms

# Seed database
& $node .\node_modules\tsx\dist\cli.mjs prisma\seed.ts
# → ✅ 6 categories, 13 products, 42 variants, 18 images, 4 banners, 12 settings

# TypeScript check
& $node .\node_modules\typescript\bin\tsc --noEmit
# → Exit 0 (no errors)

# ESLint
& $node .\node_modules\eslint\bin\eslint.js src --ext .ts,.tsx
# → ✖ 0 errors, 40 warnings

# Production build
& $node .\node_modules\next\dist\bin\next build
# → ✓ Compiled · 40 routes · Exit 0

# Dev server
& $node .\node_modules\next\dist\bin\next dev
# → ✓ Ready in 621ms — http://localhost:3000
```

---

## 7. Cách chạy app

### Yêu cầu
- Node.js ≥ 20.19 (hoặc dùng portable Node 24 như đã cấu hình)
- PostgreSQL 14+, database `lumi_beauty` đã tạo

### Chạy local (Node 24 portable)

```powershell
$node = "E:\TTTN\node24\node-v24.16.0-win-x64\node.exe"
Set-Location E:\TTTN\nike-store

# Dev server
& $node .\node_modules\next\dist\bin\next dev
# Mở http://localhost:3000
```

### Tài khoản admin
- URL: http://localhost:3000/login → tự redirect /admin
- Email: `admin@lumibeauty.vn`
- Mật khẩu: `Admin@2025`

---

## 8. File chính đã sửa

| File | Loại thay đổi |
|---|---|
| `src/lib/auth.ts` | Cookie names, warning messages |
| `src/lib/email.ts` | Toàn bộ templates → Lumi Beauty |
| `src/lib/post-display.ts` | Blog tags/categories/author → beauty |
| `src/lib/env.ts` | Railway URL example |
| `src/app/actions/account.ts` | Email subject |
| `src/app/actions/admin.ts` | Email subject |
| `src/app/actions/auth.ts` | Email subjects |
| `src/app/actions/checkout.ts` | Email subject |
| `src/app/api/payment/vnpay/callback/route.ts` | Email subject |
| `src/app/admin/reports/page.tsx` | MySQL → PostgreSQL SQL syntax |
| `src/app/globals.css` | CSS comment + class name |
| `src/components/product-quick-action.tsx` | Hydration fix + ESLint |
| `src/components/cart-item-row.tsx` | ESLint: window.location in useEffect |
| `src/components/contact-form.tsx` | ESLint: window.location in useEffect |
| `src/components/mini-cart.tsx` | ESLint: window.location in useEffect |
| `src/components/reset-password-client.tsx` | ESLint: window.location in useEffect |
| `src/components/wishlist-page-client.tsx` | ESLint: window.location in useEffect |
| `src/components/checkout-form.tsx` | ESLint: hooks before early return |
| `src/components/admin-banner-form.tsx` | ESLint: ref in render + `<a>` → `<Link>` |
| `src/components/product-reviews.tsx` | ESLint: ref in render → useEffect |
| `src/components/admin-variant-manager.tsx` | ESLint: unescaped `"` |
| `src/components/product-detail-actions.tsx` | ESLint: `let` → `const` |
| `package.json` | name: lumi-beauty |
| `BUGS.md` | Rewritten |
| `README.md` | Legacy section removed |

---

*Generated by Claude Sonnet 4.6 — Lumi Beauty QA Pass 2026-05-22*
