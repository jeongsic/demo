'use client';

import { useState, useEffect, useRef, useCallback } from 'react';
import { Note, Notebook } from '@/lib/types';

interface SearchPaletteProps {
  isOpen: boolean;
  onClose: () => void;
  notebooks: Notebook[];
  onSelectNote: (note: Note) => void;
  mobileMode?: boolean;
}

function stripHtml(html: string): string {
  return html.replace(/<[^>]*>/g, '').replace(/&nbsp;/g, ' ').trim();
}

function getSnippet(content: string, query: string): string {
  const text = stripHtml(content);
  const idx = text.toLowerCase().indexOf(query.toLowerCase());
  if (idx === -1) return text.substring(0, 100);
  const start = Math.max(0, idx - 30);
  const end = Math.min(text.length, idx + query.length + 60);
  return (start > 0 ? '…' : '') + text.substring(start, end) + (end < text.length ? '…' : '');
}

export default function SearchPalette({
  isOpen,
  onClose,
  notebooks,
  onSelectNote,
  mobileMode = false,
}: SearchPaletteProps) {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<Note[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [selectedIdx, setSelectedIdx] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);
  const timerRef = useRef<ReturnType<typeof setTimeout>>();

  const getNotebookName = (notebookId: string | null) => {
    if (!notebookId) return '미분류';
    return notebooks.find((nb) => nb.id === notebookId)?.name ?? '알 수 없음';
  };

  useEffect(() => {
    if (isOpen) {
      setQuery('');
      setResults([]);
      setSelectedIdx(0);
      const t = setTimeout(() => inputRef.current?.focus(), 60);
      return () => clearTimeout(t);
    }
  }, [isOpen]);

  const search = useCallback(async (q: string) => {
    if (!q.trim()) {
      setResults([]);
      return;
    }
    setIsLoading(true);
    try {
      const res = await fetch(`/api/notes?search=${encodeURIComponent(q)}`);
      const data = await res.json();
      setResults(data.notes ?? []);
      setSelectedIdx(0);
    } catch {
      setResults([]);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    clearTimeout(timerRef.current);
    timerRef.current = setTimeout(() => search(query), 300);
    return () => clearTimeout(timerRef.current);
  }, [query, search]);

  const handleSelect = (note: Note) => {
    onSelectNote(note);
    onClose();
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Escape') {
      onClose();
      return;
    }
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setSelectedIdx((i) => Math.min(i + 1, results.length - 1));
    }
    if (e.key === 'ArrowUp') {
      e.preventDefault();
      setSelectedIdx((i) => Math.max(i - 1, 0));
    }
    if (e.key === 'Enter' && results[selectedIdx]) {
      handleSelect(results[selectedIdx]);
    }
  };

  const ResultItem = ({ note, idx }: { note: Note; idx: number }) => (
    <button
      key={note.id}
      onClick={() => handleSelect(note)}
      className={`w-full text-left px-4 py-3 border-b border-gray-50 transition-colors ${
        idx === selectedIdx ? 'bg-green-50' : 'hover:bg-gray-50'
      }`}
    >
      <div className="flex items-center gap-2 mb-0.5">
        <span className="text-xs bg-gray-100 text-gray-500 px-1.5 py-0.5 rounded flex-shrink-0 max-w-[120px] truncate">
          {getNotebookName(note.notebook_id)}
        </span>
        <span className="text-sm font-medium text-gray-800 truncate">{note.title || '제목 없음'}</span>
      </div>
      {note.content && (
        <p className="text-xs text-gray-400 line-clamp-1">{getSnippet(note.content, query)}</p>
      )}
    </button>
  );

  // Mobile mode: full-screen inline (no overlay)
  if (mobileMode) {
    return (
      <div className="flex flex-col h-full bg-white">
        <div className="flex items-center gap-3 px-4 py-3 border-b border-gray-200 bg-gray-50 flex-shrink-0">
          <svg className="w-5 h-5 text-gray-400 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0" />
          </svg>
          <input
            ref={inputRef}
            type="text"
            placeholder="전체 노트 검색..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={handleKeyDown}
            className="flex-1 text-sm text-gray-800 placeholder-gray-400 outline-none bg-transparent"
          />
          {isLoading && (
            <div className="w-4 h-4 border-2 border-green-500 border-t-transparent rounded-full animate-spin flex-shrink-0" />
          )}
        </div>

        <div className="flex-1 overflow-y-auto">
          {!query.trim() ? (
            <div className="flex flex-col items-center justify-center h-48 gap-2 text-gray-400">
              <svg className="w-10 h-10 text-gray-200" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0" />
              </svg>
              <p className="text-sm">검색어를 입력하세요</p>
              <p className="text-xs text-gray-300">모든 노트북을 동시에 검색합니다</p>
            </div>
          ) : results.length === 0 && !isLoading ? (
            <div className="flex items-center justify-center h-48 text-sm text-gray-400">
              검색 결과가 없습니다
            </div>
          ) : (
            <>
              {results.map((note, idx) => <ResultItem key={note.id} note={note} idx={idx} />)}
              {results.length > 0 && (
                <p className="text-center text-xs text-gray-300 py-3">{results.length}개 결과</p>
              )}
            </>
          )}
        </div>
      </div>
    );
  }

  // Desktop mode: modal overlay
  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center pt-[15vh] px-4 bg-black/30"
      onClick={onClose}
    >
      <div
        className="w-full max-w-xl bg-white rounded-xl shadow-2xl border border-gray-200 overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center gap-3 px-4 py-3 border-b border-gray-100">
          <svg className="w-5 h-5 text-gray-400 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0" />
          </svg>
          <input
            ref={inputRef}
            type="text"
            placeholder="전체 노트 검색... (모든 노트북)"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={handleKeyDown}
            className="flex-1 text-sm text-gray-800 placeholder-gray-400 outline-none bg-transparent"
          />
          {isLoading && (
            <div className="w-4 h-4 border-2 border-green-500 border-t-transparent rounded-full animate-spin flex-shrink-0" />
          )}
          <button onClick={onClose} className="text-xs text-gray-400 bg-gray-100 px-1.5 py-0.5 rounded flex-shrink-0">
            ESC
          </button>
        </div>

        <div className="max-h-80 overflow-y-auto">
          {!query.trim() ? (
            <div className="px-4 py-8 text-center text-sm text-gray-400">
              검색어를 입력하면 모든 노트북에서 찾아드립니다
            </div>
          ) : results.length === 0 && !isLoading ? (
            <div className="px-4 py-8 text-center text-sm text-gray-400">검색 결과가 없습니다</div>
          ) : (
            results.map((note, idx) => <ResultItem key={note.id} note={note} idx={idx} />)
          )}
        </div>

        {results.length > 0 && (
          <div className="px-4 py-2 border-t border-gray-100 flex items-center gap-3 text-xs text-gray-400">
            <span>↑↓ 이동</span>
            <span>Enter 열기</span>
            <span className="ml-auto">{results.length}개 결과</span>
          </div>
        )}
      </div>
    </div>
  );
}
