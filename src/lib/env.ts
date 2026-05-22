const DEFAULT_DEV_BASE_URL = "http://localhost:3000";
const DEFAULT_DEV_DATABASE_URL = "postgresql://postgres:211004@127.0.0.1:5432/lumi_beauty";

function readEnv(name: string) {
  const value = process.env[name]?.trim();
  return value ? value : undefined;
}

function buildMissingEnvMessage(name: string, hint: string) {
  return `${name} environment variable is not set. ${hint}`;
}

export function getDatabaseUrl() {
  const configuredUrl = readEnv("DATABASE_URL");
  if (configuredUrl) return configuredUrl;

  if (process.env.NODE_ENV !== "production") {
    return DEFAULT_DEV_DATABASE_URL;
  }

  throw new Error(
    buildMissingEnvMessage(
      "DATABASE_URL",
      "Set it in Railway Variables using the PostgreSQL connection string.",
    ),
  );
}

export function getBaseUrl() {
  const configuredUrl = readEnv("NEXT_PUBLIC_BASE_URL");
  if (configuredUrl) return configuredUrl.replace(/\/+$/, "");

  if (process.env.NODE_ENV !== "production") {
    return DEFAULT_DEV_BASE_URL;
  }

  throw new Error(
    buildMissingEnvMessage(
      "NEXT_PUBLIC_BASE_URL",
      "Set it to your public Railway domain, for example https://lumi-beauty-production.up.railway.app.",
    ),
  );
}
