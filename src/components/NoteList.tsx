'use client';

import { useState } from 'react';
import { Note } from '@/lib/types';

interface NoteListProps {
  notes: Note[];
  selectedNote: Note | null;
  onSelectNote: (note: Note) => void;
  onDeleteNote: (id: string) => void;
  isLoading: boolean;
}

function formatDate(dateStr: string): string {
  const date = new Date(dateStr);
  const now = new Date();
  const diff = now.getTime() - date.getTime();
  const days = Math.floor(diff / (1000 * 60 * 60 * 24));

  if (days === 0) {
    return date.toLocaleTimeString('ko-KR', { hour: '2-digit', minute: '2-digit' });
  }
  if (days === 1) return '어제';
  if (days < 7) return `${days}일 전`;
  if (days < 365) return date.toLocaleDateString('ko-KR', { month: 'short', day: 'numeric' });
  return date.toLocaleDateString('ko-KR', { year: 'numeric', month: 'short', day: 'numeric' });
}

function stripHtml(html: string): string {
  return html.replace(/<[^>]*>/g, '').replace(/&nbsp;/g, ' ').trim().substring(0, 120);
}

export default function NoteList({
  notes,
  selectedNote,
  onSelectNote,
  onDeleteNote,
  isLoading,
}: NoteListProps) {
  const [contextMenu, setContextMenu] = useState<{ x: number; y: number; noteId: string } | null>(null);

  const handleContextMenu = (e: React.MouseEvent, noteId: string) => {
    e.preventDefault();
    setContextMenu({ x: e.clientX, y: e.clientY, noteId });
  };

  return (
    <div
      className="w-full md:w-72 bg-white border-r border-gray-200 flex flex-col h-full md:flex-shrink-0"
      onClick={() => setContextMenu(null)}
    >
      {/* 헤더 */}
      <div className="px-4 py-3 border-b border-gray-100 bg-gray-50 flex-shrink-0">
        <p className="text-xs font-medium text-gray-500">
          {isLoading ? '불러오는 중...' : `${notes.length}개의 노트`}
        </p>
      </div>

      {/* 노트 목록 */}
      <div className="flex-1 overflow-y-auto">
        {isLoading ? (
          <div className="flex items-center justify-center h-32">
            <div className="w-5 h-5 border-2 border-green-500 border-t-transparent rounded-full animate-spin" />
          </div>
        ) : notes.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-40 text-gray-300 gap-2">
            <svg className="w-10 h-10" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
            </svg>
            <p className="text-sm text-gray-400">노트가 없습니다</p>
            <p className="text-xs text-gray-300">새 노트를 만들어 보세요</p>
          </div>
        ) : (
          notes.map((note) => {
            const isSelected = selectedNote?.id === note.id;
            const preview = stripHtml(note.content);
            return (
              <div
                key={note.id}
                onClick={() => onSelectNote(note)}
                onContextMenu={(e) => handleContextMenu(e, note.id)}
                className={`px-4 py-3.5 cursor-pointer border-b border-gray-50 transition-colors ${
                  isSelected
                    ? 'bg-green-50 border-l-[3px] border-l-green-500'
                    : 'hover:bg-gray-50 border-l-[3px] border-l-transparent'
                }`}
              >
                <h3
                  className={`text-sm font-semibold truncate ${
                    isSelected ? 'text-green-900' : 'text-gray-800'
                  }`}
                >
                  {note.title || '제목 없음'}
                </h3>
                <p className="text-[11px] text-gray-400 mt-0.5 mb-1">
                  {formatDate(note.updated_at)}
                </p>
                {preview && (
                  <p className="text-xs text-gray-400 line-clamp-2 leading-relaxed">{preview}</p>
                )}
              </div>
            );
          })
        )}
      </div>

      {/* 우클릭 컨텍스트 메뉴 */}
      {contextMenu && (
        <>
          <div className="fixed inset-0 z-40" onClick={() => setContextMenu(null)} />
          <div
            className="fixed bg-white shadow-xl rounded-lg py-1 z-50 border border-gray-100 min-w-[140px]"
            style={{ left: contextMenu.x, top: contextMenu.y }}
          >
            <button
              onClick={() => {
                onDeleteNote(contextMenu.noteId);
                setContextMenu(null);
              }}
              className="w-full px-4 py-2 text-sm text-red-600 hover:bg-red-50 text-left flex items-center gap-2.5 transition-colors"
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
              </svg>
              노트 삭제
            </button>
          </div>
        </>
      )}
    </div>
  );
}
