import React from 'react';
import { Link2, Link2Off } from 'lucide-react';

export default function SectionGrouper({ selectedIds, sections, onGroup, onUngroup }) {
  const selected = sections.filter(s => selectedIds.includes(s.id));
  const groupIds = [...new Set(selected.filter(s => s.groupId).map(s => s.groupId))];
  const canGroup   = selectedIds.length >= 2;
  const canUngroup = groupIds.length > 0;

  return (
    <div>
      <label className="block text-xs text-slate-500 mb-2">Grouping</label>
      <div className="flex gap-2">
        <button
          onClick={onGroup}
          disabled={!canGroup}
          title={canGroup ? `Group ${selectedIds.length} sections together` : 'Select 2+ sections to group'}
          className="flex-1 flex items-center justify-center gap-1.5 py-1.5 text-[11px] bg-white/5 hover:bg-white/10 border border-white/10 text-slate-300 rounded-lg disabled:opacity-30 disabled:cursor-not-allowed transition-all"
        >
          <Link2 size={12} /> Group
        </button>
        <button
          onClick={onUngroup}
          disabled={!canUngroup}
          title={canUngroup ? 'Remove grouping from selected sections' : 'No grouped sections selected'}
          className="flex-1 flex items-center justify-center gap-1.5 py-1.5 text-[11px] bg-white/5 hover:bg-white/10 border border-white/10 text-slate-300 rounded-lg disabled:opacity-30 disabled:cursor-not-allowed transition-all"
        >
          <Link2Off size={12} /> Ungroup
        </button>
      </div>
      {canUngroup && (
        <p className="text-[10px] text-slate-600 mt-1 text-center">
          {selected.filter(s => s.groupId).length} grouped · moving one moves all
        </p>
      )}
    </div>
  );
}
