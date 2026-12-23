import React from 'react';
import { StickyNote } from 'lucide-react';

export default function SectionNotesPanel({ notes, onChange }) {
  return (
    <div>
      <label className="flex items-center gap-1.5 text-xs text-slate-500 mb-1.5">
        <StickyNote size={11} /> Developer Notes
      </label>
      <textarea
        value={notes || ''}
        onChange={(e) => onChange(e.target.value)}
        onFocus={(e) => e.stopPropagation()}
        placeholder="Add context, interactions, or links for this section..."
        rows={3}
        className="w-full text-[11px] text-slate-300 bg-white/3 border border-white/5 rounded-lg px-2.5 py-2 resize-none outline-none focus:border-violet-500/40 placeholder:text-slate-700 font-mono leading-relaxed transition-colors"
      />
    </div>
  );
}
