import React, { useMemo } from 'react';
import { Wand2 } from 'lucide-react';

function findEmptyRegions(config, sections) {
  const occupied = new Set();
  sections.forEach(s => {
    for (let c = Math.floor(s.col); c < Math.ceil(s.col + s.colSpan); c++) {
      for (let r = Math.floor(s.row); r < Math.ceil(s.row + s.rowSpan); r++) {
        if (c < config.cols && r < config.rows) occupied.add(`${c},${r}`);
      }
    }
  });

  const results = [];
  const used = new Set();

  for (let r = 0; r < config.rows; r++) {
    for (let c = 0; c < config.cols; c++) {
      const key = `${c},${r}`;
      if (occupied.has(key) || used.has(key)) continue;

      let colSpan = 1;
      while (c + colSpan < config.cols && !occupied.has(`${c + colSpan},${r}`) && !used.has(`${c + colSpan},${r}`)) colSpan++;

      let rowSpan = 1;
      outer: while (r + rowSpan < config.rows) {
        for (let ci = c; ci < c + colSpan; ci++) {
          if (occupied.has(`${ci},${r + rowSpan}`) || used.has(`${ci},${r + rowSpan}`)) break outer;
        }
        rowSpan++;
      }

      if (colSpan >= 2 || rowSpan >= 2) {
        for (let ci = c; ci < c + colSpan; ci++) {
          for (let ri = r; ri < r + rowSpan; ri++) used.add(`${ci},${ri}`);
        }
        results.push({ col: c, row: r, colSpan, rowSpan });
      }
    }
  }

  return results.slice(0, 4);
}

export default function AutoLayoutSuggester({ config, sections, onAddSection }) {
  const suggestions = useMemo(() => findEmptyRegions(config, sections), [config, sections]);

  if (suggestions.length === 0) return null;

  return (
    <div className="p-3 bg-amber-500/5 border border-amber-500/15 rounded-lg">
      <div className="flex items-center gap-1.5 mb-2">
        <Wand2 size={12} className="text-amber-400 shrink-0" />
        <span className="text-[10px] text-amber-400 font-semibold uppercase tracking-wider">Fill Suggestions</span>
      </div>
      <div className="space-y-1">
        {suggestions.map((s, i) => (
          <button
            key={i}
            onClick={() => onAddSection(s)}
            className="w-full text-left flex items-center justify-between px-2 py-1.5 bg-amber-500/5 hover:bg-amber-500/10 border border-amber-500/10 hover:border-amber-500/20 rounded-lg text-[10px] text-amber-300/70 hover:text-amber-300 transition-all"
          >
            <span>Col {s.col + 1}, Row {s.row + 1}</span>
            <span className="text-amber-500/50 font-mono">{s.colSpan}×{s.rowSpan}</span>
          </button>
        ))}
      </div>
    </div>
  );
}
