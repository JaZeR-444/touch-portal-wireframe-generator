import React from 'react';
import { computeSectionRect, computeGridMath } from '../lib/layoutMath';

const W = 160;
const H = 90;

export default function MiniMapOverlay({ config, sections, theme, panOffset, zoom, viewportW, viewportH }) {
  const sx = W / config.width;
  const sy = H / config.height;
  const layoutMath = computeGridMath(config);

  const vpW = Math.min(W, (viewportW / zoom) * sx);
  const vpH = Math.min(H, (viewportH / zoom) * sy);
  const vpX = W / 2 - (panOffset.x * sx) / zoom - vpW / 2;
  const vpY = H / 2 - (panOffset.y * sy) / zoom - vpH / 2;

  return (
    <div
      className="absolute bottom-16 right-4 z-20 rounded-lg overflow-hidden border border-white/10 shadow-2xl bg-black/40 backdrop-blur-sm"
      style={{ width: W, height: H }}
      title="Minimap — shows current viewport"
    >
      <svg width={W} height={H} style={{ display: 'block' }}>
        <rect width={W} height={H} fill={theme.bg} opacity={0.8} />
        {sections.map(s => {
          const { x, y, w, h } = computeSectionRect(s, config, layoutMath);
          return (
            <rect
              key={s.id}
              x={x * sx} y={y * sy}
              width={Math.max(1, w * sx)} height={Math.max(1, h * sy)}
              fill={s.fillColor || theme.sectionBg}
              stroke={s.color || theme.sectionBorder}
              strokeWidth={0.5}
              rx={1}
              opacity={0.9}
            />
          );
        })}
        <rect
          x={Math.max(0, vpX)} y={Math.max(0, vpY)}
          width={Math.min(W, vpW)} height={Math.min(H, vpH)}
          fill="rgba(139,92,246,0.08)"
          stroke="rgba(139,92,246,0.5)"
          strokeWidth={1}
          rx={1}
          style={{ pointerEvents: 'none' }}
        />
      </svg>
      <div className="absolute bottom-0 left-0 right-0 px-1.5 py-0.5 bg-black/50 text-[8px] text-slate-600 text-center font-mono tracking-widest uppercase">
        minimap
      </div>
    </div>
  );
}
