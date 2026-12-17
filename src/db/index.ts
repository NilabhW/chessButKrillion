import "server-only";
import { drizzle } from "drizzle-orm/postgres-js";
import postgres from "postgres";
import * as schema from "./schema";

type Db = ReturnType<typeof drizzle<typeof schema>>;

let db: Db | undefined;

/**
 * Lazily connects so builds and tests that never touch the database do not
 * need DATABASE_URL. Not used until phase 4.
 */
export function getDb(): Db {
  if (db) return db;
  const url = process.env.DATABASE_URL;
  if (!url) {
    throw new Error("DATABASE_URL is not set. Copy .env.example to .env.local.");
  }
  db = drizzle(postgres(url, { prepare: false }), { schema });
  return db;
}
