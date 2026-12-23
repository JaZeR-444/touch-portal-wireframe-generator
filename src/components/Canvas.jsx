import React, { forwardRef } from 'react';
import GridOverlay from './GridOverlay';
import SectionBlock from './SectionBlock';
import CanvasRulers from './CanvasRulers';
import SafeZoneOverlay from './SafeZoneOverlay';
import SnappingGuides from './SnappingGuides';
import { computeGridMath, computeSectionRect } from '../lib/layoutMath';

const FIT_TO_ASPECT_RATIO = {
  cover: 'xMidYMid slice',
  contain: 'xMidYMid meet',
  fill: 'none',
};

const Canvas = forwardRef(({
  config, sections, theme, selectedIds = [],
  onSectionPointerDown, onCanvasPointerDown, onCanvasPointerMove, onCanvasPointerUp,
  onSectionDoubleClick,
  isDragging,
  isExporting = false,
  showRulers = true,
  showSafeZones = false,
  deviceKey = 'none',
  dragState = null,
  spacePressed = false,
  isPanning = false,
  rubberBand = null,
  editingSection = null,
  onInlineCommit,
  onInlineCancel,
}, ref) => {
  const layoutMath = computeGridMath(config);

  return (
    <svg
      ref={ref}
      xmlns="http://www.w3.org/2000/svg"
      width={config.width}
      height={config.height}
      viewBox={`0 0 ${config.width} ${config.height}`}
      style={{ display: 'block', cursor: isPanning ? 'grabbing' : (spacePressed ? 'grab' : (isDragging ? 'grabbing' : 'default')) }}
      onPointerDown={onCanvasPointerDown}
      onPointerMove={onCanvasPointerMove}
      onPointerUp={onCanvasPointerUp}
      onPointerLeave={onCanvasPointerUp}
    >
      <defs>
        {/* Vignette Overlay */}
        <radialGradient id="bg-vignette" cx="50%" cy="50%" r="70%">
          <stop offset="0%"   stopColor="rgba(0,0,0,0)" />
          <stop offset="55%"  stopColor="rgba(0,0,0,0)" />
          <stop offset="100%" stopColor="rgba(0,0,0,0.28)" />
        </radialGradient>

        {/* --- STATIC PATTERNS FOR CARDS --- */}
        {/* Diagonal Hatching */}
        <pattern id="pattern-hatch-diag" width="16" height="16" patternTransform="rotate(45 0 0)" patternUnits="userSpaceOnUse">
          <line x1="0" y1="0" x2="0" y2="16" stroke={theme.text} strokeWidth="1.5" opacity="0.15" />
        </pattern>
        {/* Vertical Hatching */}
        <pattern id="pattern-hatch-vert" width="12" height="12" patternUnits="userSpaceOnUse">
          <line x1="0" y1="0" x2="0" y2="12" stroke={theme.text} strokeWidth="1" opacity="0.15" />
        </pattern>
        {/* Dot Matrix */}
        <pattern id="pattern-dots" width="12" height="12" patternUnits="userSpaceOnUse">
          <circle cx="6" cy="6" r="1.5" fill={theme.text} opacity="0.15" />
        </pattern>
        {/* Honeycomb Pattern */}
        <pattern id="pattern-honeycomb" width="24" height="41.56" patternUnits="userSpaceOnUse">
          <path d="M12 0 L24 6.93 L24 20.78 L12 27.71 L0 20.78 L0 6.93 Z M12 41.56 L24 34.63 L24 20.78 L12 27.71 L0 20.78 L0 34.63 Z" fill="none" stroke={theme.text} strokeWidth="1" opacity="0.08" />
        </pattern>
        {/* Perforated Plate */}
        <pattern id="pattern-perforated" width="10" height="10" patternUnits="userSpaceOnUse">
          <circle cx="5" cy="5" r="2.5" fill={theme.text} opacity="0.12" />
        </pattern>
        {/* Waves */}
        <pattern id="pattern-waves" width="20" height="10" patternUnits="userSpaceOnUse">
          <path d="M0,5 Q5,0 10,5 T20,5" fill="none" stroke={theme.text} strokeWidth="1.5" opacity="0.15" />
        </pattern>

        {/* --- STATIC SHADOW FILTERS --- */}
        {/* Soft Shadow */}
        <filter id="shadow-soft" x="-20%" y="-20%" width="140%" height="140%">
          <feDropShadow dx="0" dy="4" stdDeviation="6" floodColor="#000000" floodOpacity="0.35" />
        </filter>
        {/* Hard Shadow */}
        <filter id="shadow-hard" x="-10%" y="-10%" width="120%" height="120%">
          <feDropShadow dx="5" dy="5" stdDeviation="0" floodColor="#000000" floodOpacity="0.65" />
        </filter>

        {/* --- DYNAMIC GRADIENTS PER SECTION --- */}
        {sections.map(s => {
          const startColor = s.fillColor || theme.sectionBg;
          const endColor = s.fillColorEnd || '#000000';
          if (s.fillMode === 'gradient-v') {
            return (
              <linearGradient key={`grad-${s.id}`} id={`grad-${s.id}`} x1="0%" y1="0%" x2="0%" y2="100%">
                <stop offset="0%" stopColor={startColor} />
                <stop offset="100%" stopColor={endColor} />
              </linearGradient>
            );
          }
          if (s.fillMode === 'gradient-h') {
            return (
              <linearGradient key={`grad-${s.id}`} id={`grad-${s.id}`} x1="0%" y1="0%" x2="100%" y2="0%">
                <stop offset="0%" stopColor={startColor} />
                <stop offset="100%" stopColor={endColor} />
              </linearGradient>
            );
          }
          if (s.fillMode === 'gradient-d') {
            return (
              <linearGradient key={`grad-${s.id}`} id={`grad-${s.id}`} x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor={startColor} />
                <stop offset="100%" stopColor={endColor} />
              </linearGradient>
            );
          }
          if (s.fillMode === 'gradient-r') {
            return (
              <radialGradient key={`grad-${s.id}`} id={`grad-${s.id}`} cx="50%" cy="50%" r="50%">
                <stop offset="0%" stopColor={startColor} />
                <stop offset="100%" stopColor={endColor} />
              </radialGradient>
            );
          }
          return null;
        })}

        {/* --- DYNAMIC GLOWS/AURAS PER SECTION --- */}
        {sections.map(s => {
          const glowColor = s.shadowColor || s.color || s.borderColor || theme.accent;
          return (
            <React.Fragment key={`glow-group-${s.id}`}>
              {/* Neon Outline Glow */}
              <filter id={`glow-neon-${s.id}`} x="-30%" y="-30%" width="160%" height="160%">
                <feGaussianBlur stdDeviation="5" result="blur" />
                <feComponentTransfer in="blur" result="boost">
                  <feFuncA type="linear" slope="2" />
                </feComponentTransfer>
                <feFlood floodColor={glowColor} result="color" />
                <feComposite in="color" in2="boost" operator="in" result="coloredBlur" />
                <feMerge>
                  <feMergeNode in="coloredBlur" />
                  <feMergeNode in="SourceGraphic" />
                </feMerge>
              </filter>
              {/* Soft Diffused Aura Background Bleed */}
              <filter id={`glow-aura-${s.id}`} x="-50%" y="-50%" width="200%" height="200%">
                <feGaussianBlur stdDeviation="16" result="blur" />
                <feFlood floodColor={glowColor} floodOpacity="0.45" result="color" />
                <feComposite in="color" in2="blur" operator="in" result="coloredBlur" />
                <feMerge>
                  <feMergeNode in="coloredBlur" />
                  <feMergeNode in="SourceGraphic" />
                </feMerge>
              </filter>
            </React.Fragment>
          );
        })}
      </defs>

      {/* Base background colour */}
      {!(isExporting && config.transparentBg) && (
        <rect width="100%" height="100%" fill={theme.bg} />
      )}

      {/* Optional canvas-level background image */}
      {config.bgImage && !(isExporting && config.transparentBg) && (
        <image
          href={config.bgImage.dataUrl}
          x={0} y={0}
          width={config.width} height={config.height}
          preserveAspectRatio={FIT_TO_ASPECT_RATIO[config.bgImage.fit] ?? 'xMidYMid slice'}
        />
      )}

      {/* Radial vignette — gives the canvas depth regardless of bg colour */}
      {!(isExporting && config.transparentBg) && (
        <rect width="100%" height="100%" fill="url(#bg-vignette)" style={{ pointerEvents: 'none' }} />
      )}

      {/* Grid guides */}
      <GridOverlay config={config} layoutMath={layoutMath} theme={theme} />

      {/* Sections */}
      {sections.map(s => (
        <SectionBlock
          key={s.id}
          section={s}
          config={config}
          layoutMath={layoutMath}
          theme={theme}
          isSelected={selectedIds.includes(s.id)}
          showHandles={selectedIds.length === 1}
          onSectionPointerDown={onSectionPointerDown}
          onDoubleClick={onSectionDoubleClick}
          isExporting={isExporting}
          isDragging={isDragging || dragState !== null}
        />
      ))}

      {/* Inline text editor — SVG foreignObject overlay */}
      {!isExporting && editingSection && (() => {
        const { x, y, w } = computeSectionRect(editingSection, config, layoutMath);
        const titleX = editingSection.icon ? 44 : 16;
        return (
          <foreignObject x={x + titleX - 4} y={y + 14} width={Math.max(80, w - titleX - 8)} height={28}>
            <input
              xmlns="http://www.w3.org/1999/xhtml"
              autoFocus
              defaultValue={editingSection.title}
              onBlur={(e) => onInlineCommit(e.target.value)}
              onKeyDown={(e) => {
                e.stopPropagation();
                if (e.key === 'Enter')  { e.preventDefault(); onInlineCommit(e.target.value); }
                if (e.key === 'Escape') { e.preventDefault(); onInlineCancel(); }
              }}
              onClick={(e) => e.stopPropagation()}
              style={{
                width: '100%', height: '28px',
                background: 'rgba(0,0,0,0.75)',
                border: '1.5px solid rgba(139,92,246,0.7)',
                borderRadius: '4px',
                color: '#fff',
                fontSize: '12px',
                fontWeight: '600',
                padding: '2px 6px',
                outline: 'none',
                fontFamily: 'Outfit, system-ui, sans-serif',
                textTransform: 'uppercase',
                letterSpacing: '1px',
                boxSizing: 'border-box',
              }}
            />
          </foreignObject>
        );
      })()}

      {/* Rubber-band selection rect */}
      {!isExporting && rubberBand && (() => {
        const rx = rubberBand.w >= 0 ? rubberBand.x : rubberBand.x + rubberBand.w;
        const ry = rubberBand.h >= 0 ? rubberBand.y : rubberBand.y + rubberBand.h;
        return (
          <rect
            x={rx} y={ry}
            width={Math.abs(rubberBand.w)} height={Math.abs(rubberBand.h)}
            fill={`${theme.accent}18`}
            stroke={theme.accent}
            strokeWidth={1}
            strokeDasharray="4 3"
            style={{ pointerEvents: 'none' }}
          />
        );
      })()}

      {/* Canvas Layout Rulers */}
      {!isExporting && showRulers && (
        <CanvasRulers config={config} layoutMath={layoutMath} theme={theme} />
      )}

      {/* Device Safe Zones Overlay */}
      {!isExporting && showSafeZones && (
        <SafeZoneOverlay config={config} deviceKey={deviceKey} theme={theme} />
      )}

      {/* Section Snapping Guides */}
      {!isExporting && dragState && (
        <SnappingGuides
          config={config}
          layoutMath={layoutMath}
          sections={sections}
          dragState={dragState}
          theme={theme}
        />
      )}
    </svg>
  );
});

Canvas.displayName = 'Canvas';
export default Canvas;
