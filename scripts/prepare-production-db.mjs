import { loadEnvConfig } from "@next/env";
import { execSync } from "child_process";
import { resolve } from "path";

const projectRoot = resolve(import.meta.dirname, "..");
loadEnvConfig(projectRoot);

const DATABASE_URL = process.env.DATABASE_URL;
if (!DATABASE_URL) {
  console.error("❌ DATABASE_URL is not set. Set it in Railway Variables.");
  process.exit(1);
}

console.log("🔧 Pushing Prisma schema to production database...");
try {
  execSync("npx prisma db push --accept-data-loss", {
    stdio: "inherit",
    env: { ...process.env, DATABASE_URL },
  });
  console.log("✅ Database schema pushed successfully.");
} catch (error) {
  console.error("❌ Failed to push database schema:", error);
  process.exit(1);
}
