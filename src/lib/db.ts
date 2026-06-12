import { createClient } from '@libsql/client';

export const db = createClient({
  url: process.env.TURSO_URL!,
  authToken: process.env.TURSO_TOKEN!,
});

let initialized = false;

export async function ensureInit() {
  if (initialized) return;
  initialized = true;

  await db.execute(`
    CREATE TABLE IF NOT EXISTS notebooks (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL
    )
  `);

  await db.execute(`
    CREATE TABLE IF NOT EXISTS notes (
      id TEXT PRIMARY KEY,
      notebook_id TEXT,
      title TEXT NOT NULL DEFAULT '새 노트',
      content TEXT NOT NULL DEFAULT '',
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL
    )
  `);

  await db.execute({
    sql: `INSERT OR IGNORE INTO notebooks (id, name, created_at, updated_at) VALUES (?, ?, ?, ?)`,
    args: ['default', '내 노트북', new Date().toISOString(), new Date().toISOString()],
  });
}
