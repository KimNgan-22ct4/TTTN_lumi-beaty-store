import { spawnSync } from "node:child_process";
import process from "node:process";
import nextEnv from "@next/env";
import * as mariadb from "mariadb";

const { loadEnvConfig } = nextEnv;

loadEnvConfig(process.cwd());

const BASELINE_MIGRATION_NAME =
  process.env.PRISMA_BASELINE_MIGRATION ?? "20260405000000_init";

function requireEnv(name) {
  const value = process.env[name]?.trim();
  if (value) return value;

  throw new Error(
    `${name} environment variable is required before preparing the production database.`,
  );
}

function getPrismaCommand() {
  return "npx";
}

function runPrisma(args) {
  const result = spawnSync(getPrismaCommand(), ["prisma", ...args], {
    stdio: "inherit",
    env: process.env,
    shell: process.platform === "win32",
  });

  if (result.error) {
    throw result.error;
  }

  return result.status ?? 0;
}

async function inspectDatabase(databaseUrl) {
  const url = new URL(databaseUrl);
  const ssl =
    url.searchParams.get("ssl") === "true" ||
    url.searchParams.has("sslmode") ||
    url.searchParams.has("sslaccept")
      ? true
      : undefined;

  const connection = await mariadb.createConnection({
    host: url.hostname,
    port: Number(url.port || 3306),
    user: decodeURIComponent(url.username),
    password: decodeURIComponent(url.password),
    database: url.pathname.replace(/^\//, ""),
    ...(ssl ? { ssl } : {}),
  });

  try {
    const [tableCountRow] = await connection.query(
      "SELECT COUNT(*) AS count FROM information_schema.tables WHERE table_schema = DATABASE()",
    );
    const [migrationsTableRow] = await connection.query(
      "SELECT COUNT(*) AS count FROM information_schema.tables WHERE table_schema = DATABASE() AND table_name = '_prisma_migrations'",
    );

    return {
      tableCount: Number(tableCountRow?.count ?? 0),
      hasMigrationsTable: Number(migrationsTableRow?.count ?? 0) > 0,
    };
  } finally {
    await connection.end();
  }
}

async function main() {
  const databaseUrl = requireEnv("DATABASE_URL");
  const { tableCount, hasMigrationsTable } = await inspectDatabase(databaseUrl);

  if (tableCount === 0) {
    console.log("[railway:release] Empty database detected. Applying Prisma migrations.");
    runPrisma(["migrate", "deploy"]);
    return;
  }

  if (!hasMigrationsTable) {
    console.log(
      "[railway:release] Existing schema detected without Prisma history. Verifying schema before baselining.",
    );

    const diffExitCode = runPrisma([
      "migrate",
      "diff",
      "--exit-code",
      "--from-config-datasource",
      "--to-schema",
      "prisma/schema.prisma",
    ]);

    if (diffExitCode === 2) {
      throw new Error(
        "Existing database schema does not match prisma/schema.prisma. Import a matching dump or point Railway to the correct database before continuing.",
      );
    }

    if (diffExitCode !== 0) {
      process.exit(diffExitCode);
    }

    console.log(
      `[railway:release] Existing schema matches Prisma. Recording baseline migration ${BASELINE_MIGRATION_NAME}.`,
    );
    runPrisma(["migrate", "resolve", "--applied", BASELINE_MIGRATION_NAME]);
  }

  console.log("[railway:release] Applying pending Prisma migrations.");
  runPrisma(["migrate", "deploy"]);
}

main().catch((error) => {
  console.error("[railway:release]", error);
  process.exit(1);
});
