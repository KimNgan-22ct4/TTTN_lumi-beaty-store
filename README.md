# Nike Store Rebuild

## Local development

1. Copy `env.example` to `.env` and set at least `DATABASE_URL` plus `AUTH_SECRET`.
2. Run `npm install`.
3. Run `npm run dev`.

The app uses Next.js 16, Prisma 7, and MariaDB/MySQL.

## Railway deployment

Set these Railway Variables on the web service:

- `DATABASE_URL`: MariaDB/MySQL connection string from the Railway database service.
- `AUTH_SECRET`: random 32+ character secret for sessions.
- `NEXT_PUBLIC_BASE_URL`: `https://nike-store-production.up.railway.app`
- Add email, VNPay, and media variables too if you use those features.

`railway.json` is configured to run `npm run railway:release` before each deploy. That release step now handles both common production cases:

- Empty Railway database: runs `prisma migrate deploy` and creates the schema from `prisma/migrations/20260405000000_init`.
- Existing database without Prisma history: verifies the schema matches `prisma/schema.prisma`, records the init migration as already applied, then deploys any newer migrations.

If you want production data instead of an empty store, import your SQL dump into the Railway database before or after the first deploy.
