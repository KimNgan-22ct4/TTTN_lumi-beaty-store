# BUGS.md — Lumi Beauty

Tài liệu theo dõi bug đã phát hiện và xử lý trong quá trình QA.

## Đã sửa

| # | Mô tả | File | Trạng thái |
|---|---|---|---|
| 1 | Hydration mismatch icon trái tim wishlist (fill/stroke/strokeWidth khác nhau server vs client) | `src/components/product-quick-action.tsx` | ✅ Fixed |
| 2 | `CAST(... AS UNSIGNED)` — MySQL syntax không chạy trên PostgreSQL | `src/app/admin/reports/page.tsx` | ✅ Fixed |
| 3 | `JSON_UNQUOTE(JSON_EXTRACT(...))` — MySQL JSON function, không có trong PostgreSQL | `src/app/admin/reports/page.tsx` | ✅ Fixed |
| 4 | Cookie session name còn là `nike_store_session` / `nike_guest` | `src/lib/auth.ts` | ✅ Fixed |
| 5 | Email templates header/footer/body còn "Nike Performance Store" | `src/lib/email.ts` | ✅ Fixed |
| 6 | Email subjects trong actions còn "Nike Store —" | `src/app/actions/*.ts`, `src/app/api/payment/vnpay/callback/route.ts` | ✅ Fixed |
| 7 | Blog/Stories sidebar categories và tags còn Nike/sports content | `src/lib/post-display.ts` | ✅ Fixed |
| 8 | `package.json` name còn là `store-rebuild-react` | `package.json` | ✅ Fixed |
| 9 | CSS class `.admin-logo-link--nike` còn tồn tại (comment trong globals.css) | `src/app/globals.css` | ✅ Fixed |
| 10 | Railway URL example còn `nike-store-production.up.railway.app` | `src/lib/env.ts`, `README.md` | ✅ Fixed |

## Còn theo dõi

- VNPay integration: chưa test end-to-end do thiếu `VNPAY_TMN_CODE` thực.
- Email gửi thật: chưa test do `EMAIL_PROVIDER=log` (cần Resend API key hoặc SMTP).
- Upload ảnh sản phẩm: cần test với file thật trên local.
