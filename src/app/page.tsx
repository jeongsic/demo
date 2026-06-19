'use client';

import { useState, useEffect, useCallback } from 'react';
import { Note, Notebook } from '@/lib/types';
import Sidebar from '@/components/Sidebar';
import NoteList from '@/components/NoteList';
import NoteEditor from '@/components/NoteEditor';

export default function Home() {
  const [notebooks, setNotebooks] = useState<Notebook[]>([]);
  const [notes, setNotes] = useState<Note[]>([]);
  const [selectedNotebook, setSelectedNotebook] = useState<string | null>(null);
  const [selectedNote, setSelectedNote] = useState<Note | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const loadNotebooks = useCallback(async () => {
    try {
      const res = await fetch('/api/notebooks');
      const data = await res.json();
      const notebooks = data.notebooks ?? [];
      setNotebooks(notebooks);
      if (notebooks.length > 0) {
        setSelectedNotebook((prev) => prev ?? notebooks[0].id);
      }
    } catch (err) {
      console.error('노트북 로드 실패:', err);
    }
  }, []);

  const loadNotes = useCallback(async () => {
    setIsLoading(true);
    try {
      const params = new URLSearchParams();
      if (selectedNotebook) params.set('notebook_id', selectedNotebook);
      if (searchQuery) params.set('search', searchQuery);

      const res = await fetch(`/api/notes?${params.toString()}`);
      const data = await res.json();
      const fetched: Note[] = data.notes ?? [];

      setNotes(fetched);
      setSelectedNote((prev) => {
        if (!fetched.length) return null;
        if (prev) {
          const still = fetched.find((n) => n.id === prev.id);
          return still ?? fetched[0];
        }
        return fetched[0];
      });
    } catch (err) {
      console.error('노트 로드 실패:', err);
    } finally {
      setIsLoading(false);
    }
  }, [selectedNotebook, searchQuery]);

  useEffect(() => { loadNotebooks(); }, [loadNotebooks]);
  useEffect(() => { loadNotes(); }, [loadNotes]);

  const createNote = async () => {
    try {
      const res = await fetch('/api/notes', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ notebook_id: selectedNotebook ?? 'default' }),
      });
      const data = await res.json();
      const newNote: Note = data.note;
      setNotes((prev) => [newNote, ...prev]);
      setSelectedNote(newNote);
      // 노트북 카운트 갱신
      setNotebooks((prev) =>
        prev.map((nb) =>
          nb.id === newNote.notebook_id
            ? { ...nb, note_count: (nb.note_count ?? 0) + 1 }
            : nb,
        ),
      );
    } catch (err) {
      console.error('노트 생성 실패:', err);
    }
  };

  const updateNote = async (noteId: string, updates: Partial<Note>) => {
    try {
      const res = await fetch(`/api/notes/${noteId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(updates),
      });
      const data = await res.json();
      const updated: Note = data.note;
      setNotes((prev) => prev.map((n) => (n.id === noteId ? updated : n)));
      setSelectedNote((prev) => (prev?.id === noteId ? updated : prev));
    } catch (err) {
      console.error('노트 수정 실패:', err);
    }
  };

  const deleteNote = async (noteId: string) => {
    try {
      await fetch(`/api/notes/${noteId}`, { method: 'DELETE' });
      setNotes((prev) => {
        const next = prev.filter((n) => n.id !== noteId);
        setSelectedNote((cur) => {
          if (cur?.id !== noteId) return cur;
          return next.length > 0 ? next[0] : null;
        });
        return next;
      });
      // 노트북 카운트 갱신
      const deleted = notes.find((n) => n.id === noteId);
      if (deleted) {
        setNotebooks((prev) =>
          prev.map((nb) =>
            nb.id === deleted.notebook_id
              ? { ...nb, note_count: Math.max(0, (nb.note_count ?? 1) - 1) }
              : nb,
          ),
        );
      }
    } catch (err) {
      console.error('노트 삭제 실패:', err);
    }
  };

  const createNotebook = async (name: string) => {
    try {
      const res = await fetch('/api/notebooks', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name }),
      });
      const data = await res.json();
      setNotebooks((prev) => [...prev, data.notebook]);
      setSelectedNotebook(data.notebook.id);
    } catch (err) {
      console.error('노트북 생성 실패:', err);
    }
  };

  return (
    <div className="flex h-screen bg-white overflow-hidden">
      <Sidebar
        notebooks={notebooks}
        selectedNotebook={selectedNotebook}
        onSelectNotebook={setSelectedNotebook}
        onCreateNote={createNote}
        onCreateNotebook={createNotebook}
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
      />
      <NoteList
        notes={notes}
        selectedNote={selectedNote}
        onSelectNote={setSelectedNote}
        onDeleteNote={deleteNote}
        isLoading={isLoading}
      />
      <NoteEditor note={selectedNote} onUpdate={updateNote} />
    </div>
  );
}
