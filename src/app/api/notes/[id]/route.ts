import { NextResponse } from 'next/server';
import { db, ensureInit } from '@/lib/db';

export async function PUT(request: Request, { params }: { params: { id: string } }) {
  try {
    await ensureInit();

    const { title, content, notebook_id } = await request.json();
    const now = new Date().toISOString();

    const setClauses: string[] = ['updated_at = ?'];
    const args: string[] = [now];

    if (title !== undefined) { setClauses.unshift('title = ?'); args.unshift(title); }
    if (content !== undefined) { setClauses.unshift('content = ?'); args.unshift(content); }
    if (notebook_id !== undefined) { setClauses.unshift('notebook_id = ?'); args.unshift(notebook_id); }

    args.push(params.id);

    await db.execute({
      sql: `UPDATE notes SET ${setClauses.join(', ')} WHERE id = ?`,
      args,
    });

    const result = await db.execute({
      sql: `SELECT * FROM notes WHERE id = ?`,
      args: [params.id],
    });

    const row = result.rows[0];
    if (!row) return NextResponse.json({ error: 'Not found' }, { status: 404 });

    return NextResponse.json({
      note: {
        id: String(row.id),
        notebook_id: row.notebook_id ? String(row.notebook_id) : null,
        title: String(row.title),
        content: String(row.content),
        created_at: String(row.created_at),
        updated_at: String(row.updated_at),
      },
    });
  } catch (err) {
    console.error('[PUT /api/notes/:id]', err);
    return NextResponse.json({ error: String(err) }, { status: 500 });
  }
}

export async function DELETE(_request: Request, { params }: { params: { id: string } }) {
  try {
    await ensureInit();

    await db.execute({
      sql: `DELETE FROM notes WHERE id = ?`,
      args: [params.id],
    });

    return NextResponse.json({ success: true });
  } catch (err) {
    console.error('[DELETE /api/notes/:id]', err);
    return NextResponse.json({ error: String(err) }, { status: 500 });
  }
}
