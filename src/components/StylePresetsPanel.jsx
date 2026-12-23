import React, { useState, useCallback } from 'react';
import { Plus, X, Bookmark } from 'lucide-react';

const STORAGE_KEY = 'tp_style_presets';

export function useStylePresets() {
  const [presets, setPresets] = useState(() => {
    try { return JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]'); } catch { return []; }
  });

  const savePreset = useCallback((preset) => {
    const id = Math.random().toString(36).substr(2, 6);
    setPresets(prev => {
      const next = [...prev, { id, ...preset }];
      localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
      return next;
    });
  }, []);

  const removePreset = useCallback((id) => {
    setPresets(prev => {
      const next = prev.filter(p => p.id !== id);
      localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
      return next;
    });
  }, []);

  return { presets, savePreset, removePreset };
}

export default function StylePresetsPanel({ selectedSection, onApply, onSavePreset, presets, onRemovePreset }) {
  return (
    <div>
      <div className="flex items-center justify-between mb-2">
        <label className="text-xs text-slate-500 flex items-center gap-1.5"><Bookmark size={11} /> Style Presets</label>
        {selectedSection && (
          <button
            onClick={() => onSavePreset({
              label: selectedSection.title,
              color: selectedSection.color,
              fillColor: selectedSection.fillColor,
              cornerRadius: selectedSection.cornerRadius,
              icon: selectedSection.icon,
            })}
            title="Save current style as preset"
            className="flex items-center gap-1 text-[10px] text-slate-600 hover:text-violet-400 transition-colors"
          >
            <Plus size={10} /> Save
          </button>
        )}
      </div>
      {presets.length === 0 ? (
        <div className="text-[10px] text-slate-700 text-center py-2.5 border border-dashed border-white/5 rounded-lg">
          Save section styles to reuse them
        </div>
      ) : (
        <div className="flex flex-wrap gap-1.5">
          {presets.map(p => (
            <div
              key={p.id}
              className="group relative flex items-center gap-1.5 px-2 py-1 bg-white/5 hover:bg-white/10 border border-white/5 hover:border-white/10 rounded-lg cursor-pointer transition-all"
              onClick={() => onApply(p)}
              title={`Apply: ${p.label}`}
            >
              <div className="w-2.5 h-2.5 rounded-full shrink-0" style={{ backgroundColor: p.color || '#8b5cf6' }} />
              <span className="text-[10px] text-slate-400 group-hover:text-slate-200 transition-colors max-w-[60px] truncate">{p.label}</span>
              <button
                onMouseDown={(e) => e.stopPropagation()}
                onClick={(e) => { e.stopPropagation(); onRemovePreset(p.id); }}
                className="absolute -top-1.5 -right-1.5 w-3.5 h-3.5 bg-red-600 rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity z-10"
              >
                <X size={8} />
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
