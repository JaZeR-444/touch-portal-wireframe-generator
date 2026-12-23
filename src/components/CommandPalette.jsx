import React, { useState, useEffect, useRef } from 'react';
import { Search, X } from 'lucide-react';

export default function CommandPalette({ isOpen, onClose, commands }) {
  const [query, setQuery] = useState('');
  const [activeIdx, setActiveIdx] = useState(0);
  const inputRef = useRef(null);
  const listRef = useRef(null);

  useEffect(() => {
    if (isOpen) {
      setQuery('');
      setActiveIdx(0);
      setTimeout(() => inputRef.current?.focus(), 40);
    }
  }, [isOpen]);

  const filtered = query.trim()
    ? commands.filter(c =>
        c.label.toLowerCase().includes(query.toLowerCase()) ||
        (c.keywords || []).some(k => k.toLowerCase().includes(query.toLowerCase()))
      )
    : commands;

  useEffect(() => { setActiveIdx(0); }, [query]);

  useEffect(() => {
    if (!isOpen) return;
    const handler = (e) => {
      if (e.key === 'Escape') { onClose(); return; }
      if (e.key === 'ArrowDown') { e.preventDefault(); setActiveIdx(i => Math.min(i + 1, filtered.length - 1)); }
      if (e.key === 'ArrowUp')   { e.preventDefault(); setActiveIdx(i => Math.max(i - 1, 0)); }
      if (e.key === 'Enter') {
        e.preventDefault();
        const cmd = filtered[activeIdx];
        if (cmd) { cmd.action(); onClose(); }
      }
    };
    document.addEventListener('keydown', handler);
    return () => document.removeEventListener('keydown', handler);
  }, [isOpen, filtered, activeIdx, onClose]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[400] flex items-start justify-center pt-24">
      <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={onClose} />
      <div className="relative z-10 bg-[#14151f] border border-white/10 rounded-2xl shadow-2xl w-full max-w-lg mx-4 overflow-hidden">
        <div className="flex items-center gap-3 px-4 py-3 border-b border-white/5">
          <Search size={16} className="text-slate-500 shrink-0" />
          <input
            ref={inputRef}
            type="text"
            placeholder="Search commands..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            className="flex-1 bg-transparent text-sm text-slate-200 outline-none placeholder:text-slate-600"
          />
          <button onClick={onClose} className="p-1 text-slate-600 hover:text-white transition-colors">
            <X size={14} />
          </button>
        </div>
        <div ref={listRef} className="max-h-72 overflow-y-auto py-2">
          {filtered.length === 0 ? (
            <div className="text-center py-8 text-xs text-slate-600">No commands found</div>
          ) : (
            filtered.map((cmd, i) => (
              <button
                key={i}
                onClick={() => { cmd.action(); onClose(); }}
                className={`w-full flex items-center gap-3 px-4 py-2.5 transition-all text-left group ${i === activeIdx ? 'bg-violet-600/15 border-l-2 border-violet-500' : 'hover:bg-white/5 border-l-2 border-transparent'}`}
              >
                {cmd.icon && (
                  <div className={`w-7 h-7 rounded-lg border flex items-center justify-center shrink-0 transition-colors ${i === activeIdx ? 'bg-violet-500/20 border-violet-500/30' : 'bg-white/5 border-white/5'}`}>
                    <cmd.icon size={14} className={i === activeIdx ? 'text-violet-400' : 'text-slate-400'} />
                  </div>
                )}
                <div className="flex-1 min-w-0">
                  <div className={`text-xs font-medium transition-colors ${i === activeIdx ? 'text-violet-200' : 'text-slate-300 group-hover:text-white'}`}>{cmd.label}</div>
                  {cmd.description && <div className="text-[10px] text-slate-600 truncate">{cmd.description}</div>}
                </div>
                {cmd.shortcut && <span className="text-[10px] text-slate-600 font-mono shrink-0">{cmd.shortcut}</span>}
              </button>
            ))
          )}
        </div>
        <div className="px-4 py-2 border-t border-white/5 flex items-center gap-3 text-[10px] text-slate-700">
          <span><span className="font-mono text-slate-600">↑↓</span> navigate</span>
          <span><span className="font-mono text-slate-600">Enter</span> select</span>
          <span><span className="font-mono text-slate-600">Esc</span> close</span>
        </div>
      </div>
    </div>
  );
}
