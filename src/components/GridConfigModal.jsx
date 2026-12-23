import React from 'react';
import { X, Grid3X3 } from 'lucide-react';

export default function GridConfigModal({ isOpen, onClose, config, onUpdateConfig }) {
  if (!isOpen) return null;

  const cellW = Math.round((config.width  - 2 * config.margin - config.gap * (config.cols - 1)) / config.cols);
  const cellH = Math.round((config.height - 2 * config.margin - config.gap * (config.rows - 1)) / config.rows);

  return (
    <div className="fixed inset-0 z-[300] flex items-center justify-center">
      <div className="absolute inset-0 bg-black/50 backdrop-blur-sm" onClick={onClose} />
      <div className="relative z-10 bg-[#14151f] border border-white/10 rounded-2xl shadow-2xl w-full max-w-sm mx-4">
        <div className="flex items-center justify-between p-4 border-b border-white/5">
          <div className="flex items-center gap-2">
            <Grid3X3 size={16} className="text-violet-400" />
            <h3 className="text-sm font-semibold text-white">Grid Configuration</h3>
          </div>
          <button onClick={onClose} className="p-1 text-slate-500 hover:text-white transition-colors rounded-md hover:bg-white/5">
            <X size={16} />
          </button>
        </div>
        <div className="p-4 space-y-4">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs text-slate-500 mb-1">Columns</label>
              <input
                type="number" min="1" max="30" value={config.cols}
                onChange={(e) => onUpdateConfig({ cols: parseInt(e.target.value) || 15 })}
                className="w-full text-slate-200 bg-black/40 border border-white/10 rounded-lg px-2.5 py-1.5 text-sm outline-none focus:border-violet-500/50"
              />
            </div>
            <div>
              <label className="block text-xs text-slate-500 mb-1">Rows</label>
              <input
                type="number" min="1" max="20" value={config.rows}
                onChange={(e) => onUpdateConfig({ rows: parseInt(e.target.value) || 7 })}
                className="w-full text-slate-200 bg-black/40 border border-white/10 rounded-lg px-2.5 py-1.5 text-sm outline-none focus:border-violet-500/50"
              />
            </div>
          </div>
          <div>
            <label className="flex items-center justify-between text-xs text-slate-500 mb-1">
              Outer Margin <span className="text-slate-400 font-mono">{config.margin}px</span>
            </label>
            <input
              type="range" min="0" max="100" value={config.margin}
              onChange={(e) => onUpdateConfig({ margin: parseInt(e.target.value) })}
              className="w-full"
            />
          </div>
          <div>
            <label className="flex items-center justify-between text-xs text-slate-500 mb-1">
              Grid Gap <span className="text-slate-400 font-mono">{config.gap}px</span>
            </label>
            <input
              type="range" min="0" max="50" value={config.gap}
              onChange={(e) => onUpdateConfig({ gap: parseInt(e.target.value) })}
              className="w-full"
            />
          </div>
          <div className="p-3 bg-violet-500/10 border border-violet-500/20 rounded-lg">
            <div className="text-[10px] text-violet-400 font-bold uppercase tracking-tighter mb-1">Cell Size Preview</div>
            <div className="text-xs font-mono text-slate-300 text-center">{cellW} × {cellH} px per cell</div>
          </div>
        </div>
        <div className="p-4 pt-0">
          <button onClick={onClose} className="w-full py-2 bg-violet-600 hover:bg-violet-500 text-white text-xs font-semibold rounded-lg transition-all">
            Done
          </button>
        </div>
      </div>
    </div>
  );
}
