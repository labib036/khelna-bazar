import { createClient, type Client, type InStatement, type ResultSet, type Transaction } from "@libsql/client/web";

function normalizeTursoUrl(rawUrl: string): string {
  const trimmed = rawUrl.trim();
  if (trimmed.startsWith("libsql://")) {
    return trimmed.replace(/^libsql:\/\//, "https://");
  }
  return trimmed;
}

declare global {
  var __tursoClient: Client | undefined;
}

export function getTursoClient(): Client {
  if (globalThis.__tursoClient) {
    return globalThis.__tursoClient;
  }

  const rawUrl = process.env.TURSO_DATABASE_URL || process.env.DATABASE_URL;
  const authToken = process.env.TURSO_AUTH_TOKEN;

  if (!rawUrl) {
    throw new Error(
      "TURSO_DATABASE_URL (or DATABASE_URL) is not configured. Please set your Turso database URL and TURSO_AUTH_TOKEN."
    );
  }

  const client = createClient({
    url: normalizeTursoUrl(rawUrl),
    authToken,
  });

  if (process.env.NODE_ENV !== "production") {
    globalThis.__tursoClient = client;
  }

  return client;
}

export const turso: Client = new Proxy({} as Client, {
  get(_target, prop) {
    const client = getTursoClient();
    const val = (client as any)[prop];
    return typeof val === "function" ? val.bind(client) : val;
  },
});

export type TursoExecutor = Pick<Client, "execute"> | Pick<Transaction, "execute">;
export type { Client, InStatement, ResultSet, Transaction };
