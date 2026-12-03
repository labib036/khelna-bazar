import fs from "node:fs";
import path from "node:path";
import { createClient } from "@libsql/client/web";

function normalizeTursoUrl(rawUrl: string): string {
  if (rawUrl.startsWith("libsql://")) {
    return rawUrl.replace(/^libsql:\/\//, "https://");
  }
  return rawUrl;
}

async function main() {
  const url = process.env.TURSO_DATABASE_URL || process.env.DATABASE_URL;
  const authToken = process.env.TURSO_AUTH_TOKEN;

  if (!url) {
    throw new Error("Missing TURSO_DATABASE_URL or DATABASE_URL");
  }

  const client = createClient({
    url: normalizeTursoUrl(url),
    authToken,
  });

  const schemaPath = path.resolve(process.cwd(), "src/db/schema.sql");
  const sql = fs.readFileSync(schemaPath, "utf8");

  // Split statements safely on semicolon + newline
  const statements = sql
    .split(/;\s*(?:\r?\n|$)/)
    .map((s) => s.trim())
    .filter((s) => s.length > 0 && !s.startsWith("--") && !s.toUpperCase().startsWith("PRAGMA"));

  console.log(`Applying ${statements.length} DDL statements to Turso...`);
  await client.batch(
    statements.map((stmt) => ({ sql: stmt, args: [] })),
    "write"
  );
  console.log("Turso schema pushed successfully!");
  client.close();
}

main().catch((err) => {
  console.error("Failed to push Turso schema:", err);
  process.exit(1);
});
