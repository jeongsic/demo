'use client';

import { useState } from 'react';
import { Notebook } from '@/lib/types';

interface SidebarProps {
  notebooks: Notebook[];
  selectedNotebook: string | null;
  onSelectNotebook: (id: string | null) => void;
  onCreateNote: () => void;
  onCreateNotebook: (name: string) => void;
  searchQuery: string;
  onSearchChange: (q: string) => void;
  onOpenGlobalSearch?: () => void;
}

export default function Sidebar({
  notebooks,
  selectedNotebook,
  onSelectNotebook,
  onCreateNote,
  onCreateNotebook,
  searchQuery,
  onSearchChange,
  onOpenGlobalSearch,
}: SidebarProps) {
  const [isCreatingNotebook, setIsCreatingNotebook] = useState(false);
  const [newNotebookName, setNewNotebookName] = useState('');

  const handleCreateNotebook = () => {
    if (newNotebookName.trim()) {
      onCreateNotebook(newNotebookName.trim());
      setNewNotebookName('');
      setIsCreatingNotebook(false);
    }
  };

  return (
    <div className="w-56 bg-[#2B2B2B] flex flex-col h-full flex-shrink-0 select-none">
      {/* 로고 */}
      <div className="px-4 py-4 flex items-center gap-2.5 border-b border-white/10">
        <div className="w-7 h-7 bg-green-500 rounded-lg flex items-center justify-center flex-shrink-0">
          <svg viewBox="0 0 24 24" className="w-4 h-4 fill-white">
            <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8l-6-6zm-1 1.5L18.5 9H13V3.5zM6 20V4h5v7h7v9H6z" />
          </svg>
        </div>
        <span className="font-bold text-white text-[15px] tracking-tight">메모장</span>
      </div>

      {/* 새 노트 버튼 */}
      <div className="p-3">
        <button
          onClick={onCreateNote}
          className="w-full flex items-center justify-center gap-2 bg-green-600 hover:bg-green-500 active:bg-green-700 text-white rounded-lg py-2 px-3 text-sm font-medium transition-colors shadow-sm"
        >
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth={2.5}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M12 4v16m8-8H4" />
          </svg>
          새 노트
        </button>
      </div>

      {/* 검색 */}
      <div className="px-3 pb-3">
        <div className="relative">
          <svg className="absolute left-2.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-gray-400 pointer-events-none" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0" />
          </svg>
          <input
            type="text"
            placeholder="검색..."
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            className="w-full bg-white/10 text-gray-200 placeholder-gray-500 rounded-lg py-1.5 pl-8 pr-3 text-sm focus:outline-none focus:ring-1 focus:ring-green-500 focus:bg-white/15 transition-colors"
          />
        </div>
      </div>

      {/* 전체 검색 버튼 */}
      {onOpenGlobalSearch && (
        <div className="px-3 pb-2">
          <button
            onClick={onOpenGlobalSearch}
            className="w-full flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs text-gray-500 hover:bg-white/10 hover:text-gray-300 transition-colors"
          >
            <svg className="w-3.5 h-3.5 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0" />
            </svg>
            전체 검색
            <span className="ml-auto text-[10px] bg-white/10 px-1.5 py-0.5 rounded tracking-wide">Ctrl K</span>
          </button>
        </div>
      )}

      {/* 네비게이션 */}
      <nav className="flex-1 overflow-y-auto px-2 pb-2">
        {/* 모든 노트 */}
        <button
          onClick={() => onSelectNotebook(null)}
          className={`w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-sm transition-colors mb-0.5 ${
            selectedNotebook === null
              ? 'bg-white/15 text-white'
              : 'text-gray-400 hover:bg-white/10 hover:text-white'
          }`}
        >
          <svg className="w-4 h-4 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
          </svg>
          <span>모든 노트</span>
        </button>

        {/* 노트북 섹션 */}
        <div className="mt-4">
          <div className="flex items-center justify-between px-3 mb-1.5">
            <span className="text-[10px] font-semibold text-gray-500 uppercase tracking-widest">노트북</span>
            <button
              onClick={() => setIsCreatingNotebook(true)}
              className="text-gray-500 hover:text-gray-200 transition-colors p-0.5 rounded"
              title="노트북 추가"
            >
              <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth={2.5}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M12 4v16m8-8H4" />
              </svg>
            </button>
          </div>

          {isCreatingNotebook && (
            <div className="px-3 mb-2">
              <input
                type="text"
                placeholder="노트북 이름..."
                value={newNotebookName}
                onChange={(e) => setNewNotebookName(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') handleCreateNotebook();
                  if (e.key === 'Escape') { setIsCreatingNotebook(false); setNewNotebookName(''); }
                }}
                onBlur={() => { if (!newNotebookName) setIsCreatingNotebook(false); }}
                autoFocus
                className="w-full bg-white/15 text-gray-200 placeholder-gray-500 rounded-lg py-1.5 px-2.5 text-sm focus:outline-none focus:ring-1 focus:ring-green-500"
              />
            </div>
          )}

          {notebooks.map((notebook) => (
            <button
              key={notebook.id}
              onClick={() => onSelectNotebook(notebook.id)}
              className={`w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-sm transition-colors mb-0.5 ${
                selectedNotebook === notebook.id
                  ? 'bg-white/15 text-white'
                  : 'text-gray-400 hover:bg-white/10 hover:text-white'
              }`}
            >
              <svg className="w-4 h-4 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" />
              </svg>
              <span className="flex-1 text-left truncate">{notebook.name}</span>
              <span className="text-xs text-gray-600 flex-shrink-0">{notebook.note_count ?? 0}</span>
            </button>
          ))}
        </div>
      </nav>
    </div>
  );
}
