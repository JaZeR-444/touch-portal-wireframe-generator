import React from 'react';

export default function StatusBar({ zoom, canvasWidth, canvasHeight, sectionCount, selectedCount, overlappingCount, undoCount, redoCount }) {
  return (
    <div className="h-6 bg-[#0c0d17]/90 border-t border-white/5 flex items-center px-4 gap-4 shrink-0 select-none z-10">
      <span className="text-[10px] text-slate-600 font-mono font-medium">{canvasWidth}×{canvasHeight}</span>
      <div className="w-px h-3 bg-white/5" />
      <span className="text-[10px] text-slate-600">
        {sectionCount} section{sectionCount !== 1 ? 's' : ''}
      </span>
      {selectedCount > 0 && (
        <>
          <div className="w-px h-3 bg-white/5" />
          <span className="text-[10px] text-violet-400">{selectedCount} selected</span>
        </>
      )}
      {overlappingCount > 0 && (
        <>
          <div className="w-px h-3 bg-white/5" />
          <span className="text-[10px] text-amber-400">⚠ {overlappingCount} overlapping</span>
        </>
      )}
      <div className="ml-auto flex items-center gap-3">
        <span className="text-[10px] text-slate-600">
          {undoCount} undo{undoCount !== 1 ? 's' : ''}
        </span>
        <div className="w-px h-3 bg-white/5" />
        <span className="text-[10px] text-slate-600 font-mono">{Math.round(zoom * 100)}%</span>
      </div>
    </div>
  );
}
