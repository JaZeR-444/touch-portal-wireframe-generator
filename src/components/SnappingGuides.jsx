import React from 'react';
import { computeSectionRect } from '../lib/layoutMath';

export default function SnappingGuides({ config, layoutMath, sections, dragState, theme }) {
  if (!dragState) return null;

  const { margin } = config;
  const activeIds = dragState.startSections ? Object.keys(dragState.startSections) : [dragState.sectionId];
  
  if (activeIds.length === 0) return null;

  const activeSections = sections.filter(s => activeIds.includes(s.id));
  const otherSections = sections.filter(s => !activeIds.includes(s.id));
  
  const primaryActive = sections.find(s => s.id === dragState.sectionId) || activeSections[0];
  if (!primaryActive) return null;

  const aRect = computeSectionRect(primaryActive, config, layoutMath);
  const otherRects = otherSections.map(s => ({
    id: s.id,
    rect: computeSectionRect(s, config, layoutMath)
  }));

  const threshold = 1.5; // pixel threshold for snapping line activation
  const vLines = new Set();
  const hLines = new Set();

  const aVerts = [
    aRect.x,
    aRect.x + aRect.w / 2,
    aRect.x + aRect.w
  ];
  
  const aHorizs = [
    aRect.y,
    aRect.y + aRect.h / 2,
    aRect.y + aRect.h
  ];

  // Target vertical coordinate lines: other sections, margins, and outer boundaries
  const targetVerts = [];
  otherRects.forEach(o => {
    targetVerts.push(o.rect.x, o.rect.x + o.rect.w / 2, o.rect.x + o.rect.w);
  });
  targetVerts.push(0, margin, config.width - margin, config.width);

  // Target horizontal coordinate lines: other sections, margins, and outer boundaries
  const targetHorizs = [];
  otherRects.forEach(o => {
    targetHorizs.push(o.rect.y, o.rect.y + o.rect.h / 2, o.rect.y + o.rect.h);
  });
  targetHorizs.push(0, margin, config.height - margin, config.height);

  // Check vertical alignments
  aVerts.forEach(av => {
    targetVerts.forEach(tv => {
      if (Math.abs(av - tv) < threshold) {
        vLines.add(Math.round(tv));
      }
    });
  });

  // Check horizontal alignments
  aHorizs.forEach(ah => {
    targetHorizs.forEach(th => {
      if (Math.abs(ah - th) < threshold) {
        hLines.add(Math.round(th));
      }
    });
  });

  if (vLines.size === 0 && hLines.size === 0) return null;

  const guideColor = theme.accent || '#8b5cf6'; // premium violet/purple accent

  return (
    <g style={{ pointerEvents: 'none' }} opacity={0.85}>
      {Array.from(vLines).map(x => (
        <line
          key={`v-guide-${x}`}
          x1={x}
          y1={0}
          x2={x}
          y2={config.height}
          stroke={guideColor}
          strokeWidth={1.5}
          strokeDasharray="4 4"
        />
      ))}
      {Array.from(hLines).map(y => (
        <line
          key={`h-guide-${y}`}
          x1={0}
          y1={y}
          x2={config.width}
          y2={y}
          stroke={guideColor}
          strokeWidth={1.5}
          strokeDasharray="4 4"
        />
      ))}
    </g>
  );
}
