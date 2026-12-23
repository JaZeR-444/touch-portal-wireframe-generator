import React, { useState, useCallback } from 'react';
import { Upload } from 'lucide-react';

export default function ImportDropZone({ onImport, children }) {
  const [isDragOver, setIsDragOver] = useState(false);

  const handleDragOver = useCallback((e) => {
    const hasFile = e.dataTransfer.types.includes('Files');
    if (!hasFile) return;
    e.preventDefault();
    setIsDragOver(true);
  }, []);

  const handleDragLeave = useCallback((e) => {
    if (!e.currentTarget.contains(e.relatedTarget)) {
      setIsDragOver(false);
    }
  }, []);

  const handleDrop = useCallback((e) => {
    e.preventDefault();
    setIsDragOver(false);
    const file = e.dataTransfer.files[0];
    if (!file) return;
    if (!file.name.endsWith('.json') && file.type !== 'application/json') return;
    onImport(file);
  }, [onImport]);

  return (
    <div
      onDragOver={handleDragOver}
      onDragLeave={handleDragLeave}
      onDrop={handleDrop}
      className="relative flex-1 flex flex-col overflow-hidden"
    >
      {children}
      {isDragOver && (
        <div className="absolute inset-0 z-50 flex flex-col items-center justify-center bg-violet-900/40 backdrop-blur-sm border-4 border-dashed border-violet-400/60 rounded-sm pointer-events-none">
          <Upload size={40} className="text-violet-400 mb-3 animate-bounce" />
          <span className="text-violet-300 text-sm font-semibold">Drop JSON layout to import</span>
          <span className="text-violet-400/60 text-xs mt-1">Release to load layout</span>
        </div>
      )}
    </div>
  );
}
