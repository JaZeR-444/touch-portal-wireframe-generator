import React, { useState, useRef, useEffect } from 'react';

const SWATCHES = [
  '#ef4444','#f97316','#eab308','#22c55e','#14b8a6',
  '#3b82f6','#8b5cf6','#ec4899','#f43f5e','#10b981',
  '#6366f1','#a855f7','#06b6d4','#84cc16','#f59e0b',
  '#64748b','#94a3b8','#e2e8f0','#1e293b','#0f172a',
];

export default function ColorPickerPopover({ value, onChange, onClose }) {
  const [hex, setHex] = useState(value || '#8b5cf6');
  const ref = useRef(null);

  useEffect(() => { setHex(value || '#8b5cf6'); }, [value]);

  useEffect(() => {
    const handler = (e) => { if (ref.current && !ref.current.contains(e.target)) onClose(); };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, [onClose]);

  const apply = (c) => { setHex(c); onChange(c); };

  return (
    <div
      ref={ref}
      className="bg-[#14151f] border border-white/10 rounded-xl shadow-2xl p-3 w-52 z-[600]"
    >
      <div className="grid grid-cols-5 gap-1.5 mb-3">
        {SWATCHES.map(c => (
          <button
            key={c}
            onClick={() => apply(c)}
            className={`w-7 h-7 rounded-lg border-2 transition-transform hover:scale-110 ${value === c ? 'border-white scale-110' : 'border-transparent'}`}
            style={{ backgroundColor: c }}
          />
        ))}
      </div>
      <div className="flex items-center gap-2">
        <input
          type="color"
          value={hex}
          onChange={(e) => apply(e.target.value)}
          className="w-8 h-8 rounded cursor-pointer border-0 bg-transparent p-0 shrink-0"
        />
        <input
          type="text"
          value={hex}
          maxLength={7}
          onChange={(e) => {
            const v = e.target.value;
            setHex(v);
            if (/^#[0-9a-fA-F]{6}$/.test(v)) onChange(v);
          }}
          className="flex-1 text-xs font-mono bg-black/40 border border-white/10 rounded px-2 py-1.5 text-slate-300 outline-none focus:border-violet-500/50 transition-colors"
        />
      </div>
    </div>
  );
}
