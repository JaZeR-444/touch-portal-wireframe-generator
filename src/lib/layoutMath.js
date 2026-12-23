export function computeGridMath({ width, height, cols, rows, margin, gap }) {
  const availWidth = width - (margin * 2);
  const availHeight = height - (margin * 2);
  const cellW = (availWidth - (gap * (cols - 1))) / cols;
  const cellH = (availHeight - (gap * (rows - 1))) / rows;
  return { cellW, cellH, availWidth, availHeight };
}

export function computeSectionRect(section, config, layoutMath) {
  const { margin, gap } = config;
  const { cellW, cellH } = layoutMath;
  
  const x = margin + section.col * (cellW + gap);
  const y = margin + section.row * (cellH + gap);
  const w = (section.colSpan * cellW) + ((section.colSpan - 1) * gap);
  const h = (section.rowSpan * cellH) + ((section.rowSpan - 1) * gap);
  
  return { x, y, w, h };
}
