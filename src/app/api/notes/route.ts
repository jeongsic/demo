import { NextResponse } from 'next/server';
import { db, ensureInit } from '@/lib/db';

export async function GET(request: Request) {
  try {
    await ensureInit();

    const { searchParams } = new URL(request.url);
    const notebookId = searchParams.get('notebook_id');
    const search = searchParams.get('search');

    let sql = `SELECT * FROM notes`;
    const args: string[] = [];

    if (notebookId && search) {
      sql += ` WHERE notebook_id = ? AND (title LIKE ? OR content LIKE ?)`;
      args.push(notebookId, `%${search}%`, `%${search}%`);
    } else if (notebookId) {
      sql += ` WHERE notebook_id = ?`;
      args.push(notebookId);
    } else if (search) {
      sql += ` WHERE title LIKE ? OR content LIKE ?`;
      args.push(`%${search}%`, `%${search}%`);
    }

    sql += ` ORDER BY updated_at DESC`;

    const result = await db.execute({ sql, args });

    const notes = result.rows.map((row) => ({
      id: String(row.id),
      notebook_id: row.notebook_id ? String(row.notebook_id) : null,
      title: String(row.title),
      content: String(row.content),
      created_at: String(row.created_at),
      updated_at: String(row.updated_at),
    }));

    return NextResponse.json({ notes });
  } catch (err) {
    console.error('[GET /api/notes]', err);
    return NextResponse.json({ error: String(err) }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    await ensureInit();

    const { notebook_id = 'default', title = '새 노트', content = '' } = await request.json();
    const id = crypto.randomUUID();
    const now = new Date().toISOString();

    await db.execute({
      sql: `INSERT INTO notes (id, notebook_id, title, content, created_at, updated_at) VALUES (?, ?, ?, ?, ?, ?)`,
      args: [id, notebook_id, title, content, now, now],
    });

    return NextResponse.json({ note: { id, notebook_id, title, content, created_at: now, updated_at: now } });
  } catch (err) {
    console.error('[POST /api/notes]', err);
    return NextResponse.json({ error: String(err) }, { status: 500 });
  }
}
