import React from 'react';

export default function GridOverlay({ config, layoutMath, theme }) {
  if (!config.showGridLines) return null;
  const { margin, gap, cols, rows } = config;
  const { cellW, cellH } = layoutMath;
  const snapDivisor = config.snapDivisor || 1;
  const els = [];

  const gridStyle = config.gridStyle || 'dashed';
  const gridW = config.gridLineWidth ?? 2;
  const gridColor = config.gridColorOverride || theme.grid;
  const gridDash = gridStyle === 'solid' ? null : (gridStyle === 'dashed' ? '4 4' : null);

  // If Dot Grid is selected, we draw dots at intersections/gutters rather than full rectangular outlines
  if (gridStyle === 'dots') {
    for (let r = 0; r <= rows; r++) {
      for (let c = 0; c <= cols; c++) {
        // Compute coordinate intersection point
        const x = margin + c * (cellW + gap) - (c > 0 && c < cols ? gap / 2 : 0);
        const y = margin + r * (cellH + gap) - (r > 0 && r < rows ? gap / 2 : 0);

        els.push(
          <circle
            key={`grid-dot-${r}-${c}`}
            cx={x}
            cy={y}
            r={Math.max(1, gridW * 0.75)}
            fill={gridColor}
            opacity={0.6}
          />
        );
      }
    }
  } else {
    // Solid or Dashed Grid Outlines
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        const x = margin + c * (cellW + gap);
        const y = margin + r * (cellH + gap);

        els.push(
          <rect
            key={`grid-${r}-${c}`}
            x={x} y={y} width={cellW} height={cellH}
            fill="none"
            stroke={gridColor}
            strokeWidth={gridW}
            strokeDasharray={gridDash}
            rx="4"
          />
        );
      }
    }
  }

  // Sub-grid lines inside each cell when snapDivisor > 1 (retains snap line indicators)
  if (snapDivisor > 1) {
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        const x = margin + c * (cellW + gap);
        const y = margin + r * (cellH + gap);

        for (let s = 1; s < snapDivisor; s++) {
          const subX = x + s * (cellW / snapDivisor);
          const subY = y + s * (cellH / snapDivisor);
          els.push(
            <line
              key={`sv-${r}-${c}-${s}`}
              x1={subX} y1={y} x2={subX} y2={y + cellH}
              stroke={gridColor} strokeWidth="0.75" opacity={0.2}
            />,
            <line
              key={`sh-${r}-${c}-${s}`}
              x1={x} y1={subY} x2={x + cellW} y2={subY}
              stroke={gridColor} strokeWidth="0.75" opacity={0.2}
            />
          );
        }
      }
    }
  }

  return <g style={{ pointerEvents: 'none' }}>{els}</g>;
}
