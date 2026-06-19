import { NextResponse } from 'next/server';
import { db, ensureInit } from '@/lib/db';

export async function GET() {
  try {
    await ensureInit();

    const result = await db.execute(`
      SELECT n.id, n.name, n.created_at, n.updated_at, COUNT(nt.id) as note_count
      FROM notebooks n
      LEFT JOIN notes nt ON n.id = nt.notebook_id
      GROUP BY n.id
      ORDER BY n.created_at ASC
    `);

    const notebooks = result.rows.map((row) => ({
      id: String(row.id),
      name: String(row.name),
      created_at: String(row.created_at),
      updated_at: String(row.updated_at),
      note_count: Number(row.note_count || 0),
    }));

    return NextResponse.json({ notebooks });
  } catch (err) {
    console.error('[GET /api/notebooks]', err);
    return NextResponse.json({ error: String(err) }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    await ensureInit();

    const { name } = await request.json();
    const id = crypto.randomUUID();
    const now = new Date().toISOString();

    await db.execute({
      sql: `INSERT INTO notebooks (id, name, created_at, updated_at) VALUES (?, ?, ?, ?)`,
      args: [id, name, now, now],
    });

    return NextResponse.json({ notebook: { id, name, created_at: now, updated_at: now, note_count: 0 } });
  } catch (err) {
    console.error('[POST /api/notebooks]', err);
    return NextResponse.json({ error: String(err) }, { status: 500 });
  }
}
