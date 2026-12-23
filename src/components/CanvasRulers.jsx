import React from 'react';

export default function CanvasRulers({ config, layoutMath, theme }) {
  const { margin, gap, cols, rows, width, height } = config;
  const { cellW, cellH } = layoutMath;

  // Let's hide rulers if margin is too small to display them cleanly (e.g. less than 15px)
  if (margin < 15) return null;

  const rulerColor = theme.grid || 'rgba(255, 255, 255, 0.15)';
  const textColor = theme.text || '#ffffff';

  const colTicks = [];
  const rowTicks = [];
  const pixelTicks = [];

  // 1. Columns (Horizontal Ruler at the top)
  for (let c = 0; c < cols; c++) {
    const xStart = margin + c * (cellW + gap);
    const xEnd = xStart + cellW;
    const xCenter = xStart + cellW / 2;

    colTicks.push(
      <g key={`ruler-col-${c}`} opacity={0.4}>
        {/* Left edge tick */}
        <line
          x1={xStart} y1={margin - 10}
          x2={xStart} y2={margin}
          stroke={rulerColor} strokeWidth={1}
        />
        {/* Right edge tick */}
        <line
          x1={xEnd} y1={margin - 10}
          x2={xEnd} y2={margin}
          stroke={rulerColor} strokeWidth={1}
        />
        {/* Centered label */}
        <text
          x={xCenter} y={margin - 12}
          fill={textColor}
          fontSize={8}
          fontWeight="600"
          fontFamily="monospace"
          textAnchor="middle"
          opacity={0.8}
        >
          C{c + 1}
        </text>
      </g>
    );
  }

  // 2. Rows (Vertical Ruler on the left)
  for (let r = 0; r < rows; r++) {
    const yStart = margin + r * (cellH + gap);
    const yEnd = yStart + cellH;
    const yCenter = yStart + cellH / 2;

    rowTicks.push(
      <g key={`ruler-row-${r}`} opacity={0.4}>
        {/* Top edge tick */}
        <line
          x1={margin - 10} y1={yStart}
          x2={margin} y2={yStart}
          stroke={rulerColor} strokeWidth={1}
        />
        {/* Bottom edge tick */}
        <line
          x1={margin - 10} y1={yEnd}
          x2={margin} y2={yEnd}
          stroke={rulerColor} strokeWidth={1}
        />
        {/* Centered label */}
        <text
          x={margin - 14} y={yCenter + 3}
          fill={textColor}
          fontSize={8}
          fontWeight="600"
          fontFamily="monospace"
          textAnchor="end"
          opacity={0.8}
        >
          R{r + 1}
        </text>
      </g>
    );
  }

  // 3. Pixel markers every 50px (minor) and 100px (major with labels)
  // Horizontal Pixel Ticks (drawn at y = 2 to y = 8)
  for (let x = 100; x < width; x += 100) {
    // skip ticks that clash directly with margin area or edges
    if (Math.abs(x - margin) < 20 || Math.abs(x - (width - margin)) < 20) continue;
    pixelTicks.push(
      <g key={`ptick-h-${x}`} opacity={0.25}>
        <line
          x1={x} y1={2}
          x2={x} y2={8}
          stroke={rulerColor} strokeWidth={1.5}
        />
        <text
          x={x} y={15}
          fill={textColor}
          fontSize={7}
          fontFamily="monospace"
          textAnchor="middle"
        >
          {x}
        </text>
      </g>
    );
  }

  // Minor horizontal ticks
  for (let x = 50; x < width; x += 100) {
    if (Math.abs(x - margin) < 10) continue;
    pixelTicks.push(
      <line
        key={`ptick-h-minor-${x}`}
        x1={x} y1={2}
        x2={x} y2={5}
        stroke={rulerColor} strokeWidth={1}
        opacity={0.15}
      />
    );
  }

  // Vertical Pixel Ticks (drawn at x = 2 to x = 8)
  for (let y = 100; y < height; y += 100) {
    if (Math.abs(y - margin) < 20 || Math.abs(y - (height - margin)) < 20) continue;
    pixelTicks.push(
      <g key={`ptick-v-${y}`} opacity={0.25}>
        <line
          x1={2} y1={y}
          x2={8} y2={y}
          stroke={rulerColor} strokeWidth={1.5}
        />
        <text
          x={12} y={y + 2.5}
          fill={textColor}
          fontSize={7}
          fontFamily="monospace"
          textAnchor="start"
        >
          {y}
        </text>
      </g>
    );
  }

  // Minor vertical ticks
  for (let y = 50; y < height; y += 100) {
    if (Math.abs(y - margin) < 10) continue;
    pixelTicks.push(
      <line
        key={`ptick-v-minor-${y}`}
        x1={2} y1={y}
        x2={5} y2={y}
        stroke={rulerColor} strokeWidth={1}
        opacity={0.15}
      />
    );
  }

  return (
    <g style={{ pointerEvents: 'none' }}>
      {/* Horizontal Ruler Top Border Line */}
      <line
        x1={0} y1={margin} x2={width} y2={margin}
        stroke={rulerColor} strokeWidth={1} opacity={0.3}
      />
      {/* Vertical Ruler Left Border Line */}
      <line
        x1={margin} y1={0} x2={margin} y2={height}
        stroke={rulerColor} strokeWidth={1} opacity={0.3}
      />
      {colTicks}
      {rowTicks}
      {pixelTicks}
    </g>
  );
}
