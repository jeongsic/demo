'use client';

import { useState, useEffect, useCallback } from 'react';
import { Note, Notebook } from '@/lib/types';
import Sidebar from '@/components/Sidebar';
import NoteList from '@/components/NoteList';
import NoteEditor from '@/components/NoteEditor';
import SearchPalette from '@/components/SearchPalette';

type MobileView = 'list' | 'editor' | 'search';

export default function Home() {
  const [notebooks, setNotebooks] = useState<Notebook[]>([]);
  const [notes, setNotes] = useState<Note[]>([]);
  const [selectedNotebook, setSelectedNotebook] = useState<string | null>(null);
  const [selectedNote, setSelectedNote] = useState<Note | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [mobileView, setMobileView] = useState<MobileView>('list');
  const [isSearchOpen, setIsSearchOpen] = useState(false);

  const loadNotebooks = useCallback(async () => {
    try {
      const res = await fetch('/api/notebooks');
      const data = await res.json();
      const nbs: Notebook[] = data.notebooks ?? [];
      setNotebooks(nbs);
      if (nbs.length > 0) {
        setSelectedNotebook((prev) => prev ?? nbs[0].id);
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

  // Ctrl+K / Cmd+K: desktop → palette modal, mobile → search tab
  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key === 'k') {
        e.preventDefault();
        if (window.innerWidth < 768) {
          setMobileView('search');
        } else {
          setIsSearchOpen(true);
        }
      }
    };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, []);

  const createNote = useCallback(async () => {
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
  }, [selectedNotebook]);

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

  // Note 선택: 모바일에서는 에디터 뷰로 전환
  const handleSelectNote = useCallback((note: Note) => {
    setSelectedNote(note);
    setMobileView('editor');
  }, []);

  // 검색 결과에서 Note 선택: 노트북 컨텍스트도 맞춤
  const handleSearchSelectNote = useCallback((note: Note) => {
    if (note.notebook_id) setSelectedNotebook(note.notebook_id);
    setSelectedNote(note);
    setMobileView('editor');
    setIsSearchOpen(false);
  }, []);

  // 모바일 새노트 버튼: 생성 후 에디터 뷰로 전환
  const handleMobileCreateNote = useCallback(async () => {
    await createNote();
    setMobileView('editor');
  }, [createNote]);

  return (
    <div className="flex flex-col h-screen bg-white overflow-hidden md:flex-row">

      {/* 사이드바: 데스크탑 전용 */}
      <div className="hidden md:flex flex-shrink-0">
        <Sidebar
          notebooks={notebooks}
          selectedNotebook={selectedNotebook}
          onSelectNotebook={setSelectedNotebook}
          onCreateNote={createNote}
          onCreateNotebook={createNotebook}
          searchQuery={searchQuery}
          onSearchChange={setSearchQuery}
          onOpenGlobalSearch={() => setIsSearchOpen(true)}
        />
      </div>

      {/* 노트 목록 패널: 모바일=list뷰일 때, 데스크탑=항상 */}
      <div className={`${mobileView === 'list' ? 'flex' : 'hidden'} flex-col flex-1 overflow-hidden md:flex md:flex-none`}>
        {/* 모바일 전용: 노트북 선택 헤더 */}
        <div className="md:hidden px-4 py-2.5 bg-[#2B2B2B] flex items-center gap-2 flex-shrink-0">
          <svg className="w-4 h-4 text-gray-400 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" />
          </svg>
          <select
            value={selectedNotebook ?? ''}
            onChange={(e) => setSelectedNotebook(e.target.value || null)}
            className="flex-1 text-sm font-semibold text-white bg-transparent outline-none cursor-pointer"
          >
            <option value="" className="bg-[#2B2B2B] text-white">모든 노트</option>
            {notebooks.map((nb) => (
              <option key={nb.id} value={nb.id} className="bg-[#2B2B2B] text-white">{nb.name}</option>
            ))}
          </select>
        </div>
        <NoteList
          notes={notes}
          selectedNote={selectedNote}
          onSelectNote={handleSelectNote}
          onDeleteNote={deleteNote}
          isLoading={isLoading}
        />
      </div>

      {/* 에디터 패널: 모바일=editor뷰일 때, 데스크탑=항상 */}
      <div className={`${mobileView === 'editor' ? 'flex' : 'hidden'} flex-col flex-1 overflow-hidden md:flex`}>
        <NoteEditor note={selectedNote} onUpdate={updateNote} onBack={() => setMobileView('list')} />
      </div>

      {/* 검색 패널: 모바일=search뷰일 때만, 데스크탑 미표시 */}
      {mobileView === 'search' && (
        <div className="md:hidden flex flex-col flex-1 overflow-hidden">
          <SearchPalette
            isOpen={true}
            onClose={() => setMobileView('list')}
            notebooks={notebooks}
            onSelectNote={handleSearchSelectNote}
            mobileMode
          />
        </div>
      )}

      {/* 모바일 하단 탭 바 */}
      <div className="md:hidden flex-shrink-0 border-t border-gray-200 bg-white flex">
        <button
          onClick={() => setMobileView('list')}
          className={`flex-1 py-3 flex flex-col items-center gap-0.5 text-xs font-medium transition-colors ${
            mobileView === 'list' || mobileView === 'editor' ? 'text-green-600' : 'text-gray-400'
          }`}
        >
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
          </svg>
          노트
        </button>
        <button
          onClick={() => setMobileView('search')}
          className={`flex-1 py-3 flex flex-col items-center gap-0.5 text-xs font-medium transition-colors ${
            mobileView === 'search' ? 'text-green-600' : 'text-gray-400'
          }`}
        >
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0" />
          </svg>
          검색
        </button>
        <button
          onClick={handleMobileCreateNote}
          className="flex-1 py-3 flex flex-col items-center gap-0.5 text-xs font-medium text-gray-400 hover:text-green-600 active:text-green-700 transition-colors"
        >
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
          </svg>
          새 노트
        </button>
      </div>

      {/* 데스크탑 전용: Ctrl+K 검색 팔레트 */}
      <SearchPalette
        isOpen={isSearchOpen}
        onClose={() => setIsSearchOpen(false)}
        notebooks={notebooks}
        onSelectNote={handleSearchSelectNote}
      />
    </div>
  );
}
