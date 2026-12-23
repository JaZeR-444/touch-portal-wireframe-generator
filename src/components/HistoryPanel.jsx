import React from 'react';
import { X, History, RotateCcw, RotateCw } from 'lucide-react';

export default function HistoryPanel({ isOpen, onClose, undoStack, redoStack, onUndo, onRedo }) {
  if (!isOpen) return null;

  const total = undoStack.length + redoStack.length;

  return (
    <div className="fixed right-72 top-14 w-52 z-[100] bg-[#12131c]/97 border-l border-white/5 backdrop-blur-md flex flex-col shadow-2xl"
      style={{ bottom: 24 }}>
      <div className="flex items-center justify-between px-3 py-2.5 border-b border-white/5 shrink-0">
        <div className="flex items-center gap-2">
          <History size={13} className="text-violet-400" />
          <span className="text-xs font-semibold text-white">History</span>
          {total > 0 && <span className="text-[10px] text-slate-600 font-mono">({total})</span>}
        </div>
        <button onClick={onClose} className="p-1 text-slate-500 hover:text-white transition-colors rounded hover:bg-white/5">
          <X size={13} />
        </button>
      </div>
      <div className="flex-1 overflow-y-auto py-2 min-h-0">
        {total === 0 ? (
          <div className="text-center py-8 text-[10px] text-slate-700">No history yet</div>
        ) : (
          <div className="px-2 space-y-0.5">
            {[...redoStack].map((_, i) => (
              <div key={`r${i}`} className="px-2 py-1.5 rounded text-[10px] text-slate-700 italic flex items-center gap-2">
                <RotateCw size={9} className="shrink-0" />
                <span>Future state {redoStack.length - i}</span>
              </div>
            ))}
            <div className="px-2 py-1.5 rounded bg-violet-600/10 border border-violet-500/20 flex items-center gap-2">
              <div className="w-1.5 h-1.5 rounded-full bg-violet-400 shrink-0" />
              <span className="text-[10px] text-violet-300 font-medium">Current</span>
            </div>
            {[...undoStack].reverse().map((_, i) => (
              <button
                key={`u${i}`}
                onClick={() => { for (let j = 0; j <= i; j++) onUndo(); }}
                className="w-full text-left px-2 py-1.5 rounded text-[10px] text-slate-600 hover:text-slate-300 hover:bg-white/5 transition-all flex items-center gap-2"
              >
                <RotateCcw size={9} className="shrink-0 text-slate-700" />
                <span>Checkpoint {undoStack.length - i}</span>
              </button>
            ))}
          </div>
        )}
      </div>
      <div className="p-2 border-t border-white/5 flex gap-1.5 shrink-0">
        <button
          onClick={onUndo}
          disabled={undoStack.length === 0}
          className="flex-1 flex items-center justify-center gap-1 py-1.5 text-[10px] bg-white/5 hover:bg-white/10 text-slate-400 hover:text-white rounded-lg disabled:opacity-30 disabled:cursor-not-allowed transition-all"
        >
          <RotateCcw size={10} /> Undo
        </button>
        <button
          onClick={onRedo}
          disabled={redoStack.length === 0}
          className="flex-1 flex items-center justify-center gap-1 py-1.5 text-[10px] bg-white/5 hover:bg-white/10 text-slate-400 hover:text-white rounded-lg disabled:opacity-30 disabled:cursor-not-allowed transition-all"
        >
          <RotateCw size={10} /> Redo
        </button>
      </div>
    </div>
  );
}
