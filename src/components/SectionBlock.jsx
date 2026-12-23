import React from 'react';
import { computeSectionRect } from '../lib/layoutMath';
import { ICON_SET } from '../lib/iconSet';

const FIT_TO_ASPECT_RATIO = {
  cover: 'xMidYMid slice',
  contain: 'xMidYMid meet',
  fill: 'none',
};

const HANDLE_SIZE = 12;

// Utility to generate path string for custom rounded or beveled corners (asymmetric)
function getCardPathD(w, h, rxLT, rxRT, rxRB, rxLB, bevelCorners) {
  const maxRadiusW = w / 2;
  const maxRadiusH = h / 2;
  const limit = (r) => Math.max(0, Math.min(r, maxRadiusW, maxRadiusH));
  
  const lt = limit(rxLT);
  const rt = limit(rxRT);
  const rb = limit(rxRB);
  const lb = limit(rxLB);

  if (bevelCorners) {
    return `M ${lt},0 L ${w - rt},0 L ${w},${rt} L ${w},${h - rb} L ${w - rb},${h} L ${lb},${h} L 0,${h - lb} L 0,${lt} Z`;
  } else {
    return `M ${lt},0 L ${w - rt},0 A ${rt},${rt} 0 0 1 ${w},${rt} L ${w},${h - rb} A ${rb},${rb} 0 0 1 ${w - rb},${h} L ${lb},${h} A ${lb},${lb} 0 0 1 0,${h - lb} L 0,${lt} A ${lt},${lt} 0 0 1 ${lt},0 Z`;
  }
}

function formatText(txt, casing) {
  if (!txt) return '';
  if (casing === 'uppercase') return txt.toUpperCase();
  if (casing === 'lowercase') return txt.toLowerCase();
  if (casing === 'capitalize') return txt.replace(/\b\w/g, c => c.toUpperCase());
  return txt;
}

export default function SectionBlock({
  section, config, layoutMath, theme, isSelected, showHandles, onSectionPointerDown,
  onDoubleClick, onContextMenu,
  isExporting = false, isDragging = false
}) {
  const { x, y, w, h } = computeSectionRect(section, config, layoutMath);
  
  // 1. Corners (asymmetric or linked)
  const rxLT = section.rxLT ?? section.cornerRadius ?? 12;
  const rxRT = section.rxRT ?? section.cornerRadius ?? 12;
  const rxRB = section.rxRB ?? section.cornerRadius ?? 12;
  const rxLB = section.rxLB ?? section.cornerRadius ?? 12;
  const bevelCorners = !!section.bevelCorners;

  const pathD = getCardPathD(w, h, rxLT, rxRT, rxRB, rxLB, bevelCorners);
  const clipId = `clip-${section.id}`;
  const iconData = section.icon ? ICON_SET[section.icon] : null;

  // 2. Fills & Backdrop Types
  const fillMode = section.fillMode || 'solid';
  let fillColor = section.fillColor || theme.sectionBg;
  if (fillMode.startsWith('gradient')) {
    fillColor = `url(#grad-${section.id})`;
  } else if (fillMode === 'glass') {
    fillColor = theme.id === 'light' ? 'rgba(255, 255, 255, 0.42)' : 'rgba(20, 20, 25, 0.42)';
  }
  const isPatternOverlay = ['hatch-diag', 'hatch-vert', 'dots', 'honeycomb', 'perforated', 'waves'].includes(fillMode);

  // 3. Borders & stitch frames
  const borderStyle = section.borderStyle || 'solid';
  const borderWidth = borderStyle === 'none' ? 0 : (section.borderWidth ?? 2);
  const borderColor = isSelected ? theme.accent : (section.borderColor || theme.sectionBorder);
  
  let borderDash = null;
  if (borderStyle === 'dashed') {
    borderDash = '6 4';
  } else if (borderStyle === 'dotted') {
    borderDash = '2 3';
  } else if (borderStyle === 'stitch') {
    borderDash = '4 4';
  }

  // Border Edge overrides (allow disabling individual sides)
  const edges = section.borderEdges || { top: true, left: true, bottom: true, right: true };
  const drawSingleEdges = !edges.top || !edges.left || !edges.bottom || !edges.right;

  // 4. Elevation Filters (Shadow / Glow)
  let filterVal = undefined;
  // Bypassed during drags to keep rendering performant
  if (!isDragging) {
    if (section.shadowMode === 'soft') {
      filterVal = 'url(#shadow-soft)';
    } else if (section.shadowMode === 'hard') {
      filterVal = 'url(#shadow-hard)';
    } else if (section.shadowMode === 'glow') {
      filterVal = `url(#glow-neon-${section.id})`;
    } else if (section.shadowMode === 'aura') {
      filterVal = `url(#glow-aura-${section.id})`;
    }
  }

  // 5. Accent Bars
  const accentColor = section.color || null;
  const accentPosition = section.accentPosition || (accentColor ? 'top' : 'none');
  const accentHeight = section.accentHeight ?? 4;
  
  let ax = 0, ay = 0, aw = w, ah = h;
  if (accentPosition === 'top') {
    ah = accentHeight;
  } else if (accentPosition === 'bottom') {
    ay = h - accentHeight;
    ah = accentHeight;
  } else if (accentPosition === 'left') {
    aw = accentHeight;
  } else if (accentPosition === 'right') {
    ax = w - accentHeight;
    aw = accentHeight;
  }

  // 6. Typography & Text Settings
  const fontFamily = section.fontFamily || 'outfit';
  let fontStack = "'Outfit', system-ui, -apple-system, sans-serif";
  if (fontFamily === 'monospace') {
    fontStack = "'JetBrains Mono', 'Fira Code', monospace";
  } else if (fontFamily === 'serif') {
    fontStack = "'Playfair Display', Georgia, serif";
  }

  const titleSize = section.titleSize ?? 14;
  const titleWeight = section.titleWeight || '600';
  const letterSpacing = section.letterSpacing !== undefined ? `${section.letterSpacing}px` : '1px';
  const titleAlignment = section.titleAlignment || 'left';
  const titleCase = section.titleCase || 'uppercase';
  const titleOpacity = section.titleOpacity ?? 0.9;
  
  // Icon layout options
  const iconSize = section.iconSize ?? 22;
  const iconAlign = section.iconAlignment || 'left';
  const iconBg = section.iconBg || 'none';
  const iconBgOpacity = section.iconBgOpacity ?? 0.15;
  const iconColor = section.image ? '#ffffff' : (section.iconColor || section.color || theme.text);
  const textColor = section.image ? '#ffffff' : (section.color || theme.text);
  const iconStrokeWidth = section.iconStrokeWidth ?? 2;

  let badgeX = 12, badgeY = 8;
  let ix = 12, iy = 8;
  
  if (iconAlign === 'left') {
    badgeX = 12;
    badgeY = 6;
    ix = iconBg !== 'none' ? badgeX + 5 : 12;
    iy = iconBg !== 'none' ? badgeY + 5 : 8;
  } else if (iconAlign === 'right') {
    badgeX = w - iconSize - 16;
    badgeY = 6;
    ix = iconBg !== 'none' ? badgeX + 5 : w - iconSize - 12;
    iy = iconBg !== 'none' ? badgeY + 5 : 8;
  } else if (iconAlign === 'center') {
    badgeX = (w - iconSize - 10) / 2;
    badgeY = (h - iconSize - 10) / 2;
    ix = iconBg !== 'none' ? badgeX + 5 : (w - iconSize) / 2;
    iy = iconBg !== 'none' ? badgeY + 5 : (h - iconSize) / 2;
  }

  // Adjust title coordinates based on alignment and icon spacing
  let titleX = 16;
  let textAnchor = 'start';
  
  if (titleAlignment === 'left') {
    titleX = (iconData && iconAlign === 'left') ? (iconSize + 24) : 16;
    textAnchor = 'start';
  } else if (titleAlignment === 'center') {
    titleX = w / 2;
    textAnchor = 'middle';
  } else if (titleAlignment === 'right') {
    titleX = (iconData && iconAlign === 'right') ? (w - iconSize - 24) : w - 16;
    textAnchor = 'end';
  }

  const hasSubtitle = !!section.subtitle;
  const titleY = hasSubtitle ? 22 : 28;
  const subtitleY = 38;
  const subtitleOpacity = section.subtitleOpacity ?? 0.6;
  const rawTitle = section.title || 'Untitled';
  const displayTitle = formatText(rawTitle, titleCase) + (section.blinkingCursor ? '_' : '');

  // 7. Event Handlers
  const startDrag = (type) => (e) => {
    e.stopPropagation();
    onSectionPointerDown(e, section.id, type);
  };

  return (
    <g transform={`translate(${x}, ${y})`}>
      <defs>
        {/* Clip Path for backgrounds & images to respect rounded/beveled corners */}
        <clipPath id={clipId}>
          <path d={pathD} />
        </clipPath>
      </defs>

      {/* --- Card Body Frame --- */}
      <path
        d={pathD}
        fill={fillColor}
        stroke={drawSingleEdges ? 'none' : borderColor}
        strokeWidth={drawSingleEdges ? 0 : borderWidth}
        strokeDasharray={borderStyle === 'stitch' ? null : borderDash}
        filter={filterVal}
        onPointerDown={startDrag('move')}
        onDoubleClick={onDoubleClick ? (e) => { e.stopPropagation(); onDoubleClick(e, section.id); } : undefined}
        onContextMenu={onContextMenu ? (e) => { e.preventDefault(); e.stopPropagation(); onContextMenu(e, section.id); } : undefined}
        style={{ cursor: 'move' }}
      />

      {/* Single Edge Borders (rendered inside when drawSingleEdges is active) */}
      {drawSingleEdges && (
        <g clipPath={`url(#${clipId})`} style={{ pointerEvents: 'none' }}>
          {edges.top && <line x1={0} y1={0} x2={w} y2={0} stroke={borderColor} strokeWidth={borderWidth * 2} strokeDasharray={borderDash} />}
          {edges.left && <line x1={0} y1={0} x2={0} y2={h} stroke={borderColor} strokeWidth={borderWidth * 2} strokeDasharray={borderDash} />}
          {edges.bottom && <line x1={0} y1={h} x2={w} y2={h} stroke={borderColor} strokeWidth={borderWidth * 2} strokeDasharray={borderDash} />}
          {edges.right && <line x1={w} y1={0} x2={w} y2={h} stroke={borderColor} strokeWidth={borderWidth * 2} strokeDasharray={borderDash} />}
        </g>
      )}

      {/* Offset Frame Stroke (rendered shifted outwards) */}
      {section.offsetFrame && borderWidth > 0 && (
        <path
          d={getCardPathD(w + 6, h + 6, rxLT + 3, rxRT + 3, rxRB + 3, rxLB + 3, bevelCorners)}
          transform="translate(-3, -3)"
          fill="none"
          stroke={borderColor}
          strokeWidth={Math.max(1, borderWidth - 1)}
          strokeDasharray="4 4"
          opacity={0.4}
          style={{ pointerEvents: 'none' }}
        />
      )}

      {/* Pattern Overlay (Hatch, dots, etc.) */}
      {isPatternOverlay && (
        <path
          d={pathD}
          fill={`url(#pattern-${fillMode})`}
          style={{ pointerEvents: 'none' }}
        />
      )}

      {/* Background Image (with dynamic scrim and clip path) */}
      {section.image && (
        <>
          <image
            href={section.image.dataUrl}
            x={0} y={0} width={w} height={h}
            preserveAspectRatio={FIT_TO_ASPECT_RATIO[section.image.fit] ?? 'xMidYMid slice'}
            clipPath={`url(#${clipId})`}
            filter={section.grayscaleTint ? 'grayscale(100%)' : undefined}
            onPointerDown={startDrag('move')}
            style={{ cursor: 'move' }}
          />
          {/* Image Scrim */}
          <path
            d={pathD}
            fill={`rgba(0,0,0,${section.scrimOpacity ?? 0.42})`}
            style={{ pointerEvents: 'none' }}
          />
        </>
      )}

      {/* Accent Bar */}
      {accentPosition !== 'none' && accentColor && (
        <g clipPath={`url(#${clipId})`} style={{ pointerEvents: 'none' }}>
          {section.accentMode === 'segmented' ? (
            // Segmented Accent Pill
            <g>
              {[...Array(5)].map((_, i) => {
                const segW = w / 5;
                const segH = h / 5;
                return (
                  <rect
                    key={i}
                    x={accentPosition === 'left' || accentPosition === 'right' ? ax : i * segW + 1}
                    y={accentPosition === 'top' || accentPosition === 'bottom' ? ay : i * segH + 1}
                    width={accentPosition === 'left' || accentPosition === 'right' ? aw : segW - 2}
                    height={accentPosition === 'top' || accentPosition === 'bottom' ? ah : segH - 2}
                    fill={accentColor}
                    opacity={i % 2 === 0 ? 0.9 : 0.4}
                  />
                );
              })}
            </g>
          ) : (
            // Flat Accent Pill
            <rect
              x={ax} y={ay} width={aw} height={ah}
              fill={accentColor}
              rx={section.accentCaps === 'round' ? accentHeight / 2 : 0}
            />
          )}
        </g>
      )}

      {/* Inset stitch outline frame */}
      {borderStyle === 'stitch' && (
        <path
          d={getCardPathD(w - 10, h - 10, Math.max(0, rxLT - 5), Math.max(0, rxRT - 5), Math.max(0, rxRB - 5), Math.max(0, rxLB - 5), bevelCorners)}
          transform="translate(5, 5)"
          fill="none"
          stroke={borderColor}
          strokeWidth="1"
          strokeDasharray="3 3"
          opacity={0.5}
          style={{ pointerEvents: 'none' }}
        />
      )}

      {/* Inner double border outline */}
      {(borderStyle === 'double' || section.innerBorder) && (
        <path
          d={getCardPathD(w - 10, h - 10, Math.max(0, rxLT - 5), Math.max(0, rxRT - 5), Math.max(0, rxRB - 5), Math.max(0, rxLB - 5), bevelCorners)}
          transform="translate(5, 5)"
          fill="none"
          stroke={borderColor}
          strokeWidth={Math.max(1, borderWidth - 1)}
          opacity={0.65}
          style={{ pointerEvents: 'none' }}
        />
      )}

      {/* Icon Enclosure Badge */}
      {iconData && iconBg !== 'none' && (
        <rect
          x={badgeX} y={badgeY}
          width={iconSize + 10} height={iconSize + 10}
          fill={iconColor}
          opacity={iconBgOpacity}
          rx={iconBg === 'circle' ? (iconSize + 10) / 2 : 6}
          style={{ pointerEvents: 'none' }}
        />
      )}

      {/* Icon SVG Paths */}
      {iconData && (
        <svg
          x={ix} y={iy}
          width={iconSize} height={iconSize}
          viewBox="0 0 24 24"
          fill="none"
          stroke={iconColor}
          strokeWidth={iconStrokeWidth}
          strokeLinecap="round"
          strokeLinejoin="round"
          opacity={0.85}
          style={{ pointerEvents: 'none' }}
        >
          {iconData.els.map(([Tag, attrs], i) => (
            <Tag key={i} {...attrs} />
          ))}
        </svg>
      )}

      {/* Main Title Header */}
      <text
        x={titleX} y={titleY}
        fill={textColor}
        fontSize={titleSize}
        fontWeight={titleWeight}
        fontFamily={fontStack}
        textAnchor={textAnchor}
        opacity={titleOpacity}
        style={{ letterSpacing, opacity: titleOpacity, pointerEvents: 'none' }}
      >
        {displayTitle}
      </text>

      {/* Subtitle Description */}
      {hasSubtitle && (
        <text
          x={titleX} y={subtitleY}
          fill={textColor}
          fontSize={titleSize - 3}
          fontWeight="400"
          fontFamily={fontStack}
          textAnchor={textAnchor}
          opacity={subtitleOpacity}
          style={{ pointerEvents: 'none' }}
        >
          {section.subtitle}
        </text>
      )}

      {/* Decorative dot — only when no icon, center alignment or no image */}
      {!iconData && !section.image && titleAlignment !== 'center' && (
        <circle
          cx={w - 20} cy={22} r={4}
          fill={section.color || theme.text}
          opacity={0.4}
          style={{ pointerEvents: 'none' }}
        />
      )}

      {/* Dashed inner guidelines area — hidden when image/pattern is active */}
      {!section.image && fillMode === 'solid' && (
        <rect
          x={16} y={hasSubtitle ? 52 : 48} width={w - 32} height={hasSubtitle ? h - 68 : h - 64}
          fill="none"
          stroke={theme.text}
          strokeWidth="1"
          strokeDasharray="2 6"
          opacity={0.08}
          rx={6}
          style={{ pointerEvents: 'none' }}
        />
      )}

      {/* Technical Corner Brackets */}
      {section.showCornerTicks && (
        <g stroke={iconColor} strokeWidth="1.5" fill="none" opacity="0.45" style={{ pointerEvents: 'none' }}>
          <path d="M 14,20 L 14,14 L 20,14" />
          <path d={`M ${w - 20},14 L ${w - 14},14 L ${w - 14},20`} />
          <path d={`M 14,${h - 20} L 14,${h - 14} L 20,${h - 14}`} />
          <path d={`M ${w - 20},${h - 14} L ${w - 14},${h - 14} L ${w - 14},${h - 20}`} />
        </g>
      )}

      {/* Technical Crosshairs (plus at center) */}
      {section.showCrosshairs && (
        <g stroke={iconColor} strokeWidth="1" opacity="0.3" style={{ pointerEvents: 'none' }}>
          <line x1={w / 2 - 8} y1={h / 2} x2={w / 2 + 8} y2={h / 2} />
          <line x1={w / 2} y1={h / 2 - 8} x2={w / 2} y2={h / 2 + 8} />
          <circle cx={w / 2} cy={h / 2} r="2.5" fill="none" />
        </g>
      )}

      {/* Coordinates Annotation Label */}
      {!isExporting && section.showCoordinates && (
        <text
          x={16} y={h - 14}
          fill={theme.text}
          fontSize={9}
          fontFamily="'JetBrains Mono', monospace"
          opacity={0.35}
          style={{ pointerEvents: 'none' }}
        >
          {`C${section.col},R${section.row}`}
        </text>
      )}

      {/* Size Annotation Label */}
      {!isExporting && section.showSize && (
        <text
          x={w - 16} y={h - 14}
          fill={theme.text}
          fontSize={9}
          fontFamily="'JetBrains Mono', monospace"
          opacity={0.35}
          textAnchor="end"
          style={{ pointerEvents: 'none' }}
        >
          {`${Math.round(w)}×${Math.round(h)}px`}
        </text>
      )}

      {/* --- Resize Handles (Active Selection) --- */}
      {isSelected && showHandles && (
        <>
          {[
            { hx: w - HANDLE_SIZE/2,     hy: h/2 - HANDLE_SIZE/2, type: 'resize-e',  cursor: 'ew-resize'   },
            { hx: w/2 - HANDLE_SIZE/2,   hy: h - HANDLE_SIZE/2,   type: 'resize-s',  cursor: 'ns-resize'   },
            { hx: w - HANDLE_SIZE/2,     hy: h - HANDLE_SIZE/2,   type: 'resize-se', cursor: 'nwse-resize' },
            { hx: -HANDLE_SIZE/2,        hy: h/2 - HANDLE_SIZE/2, type: 'resize-w',  cursor: 'ew-resize'   },
            { hx: w/2 - HANDLE_SIZE/2,   hy: -HANDLE_SIZE/2,      type: 'resize-n',  cursor: 'ns-resize'   },
            { hx: -HANDLE_SIZE/2,        hy: -HANDLE_SIZE/2,      type: 'resize-nw', cursor: 'nwse-resize' },
            { hx: w - HANDLE_SIZE/2,     hy: -HANDLE_SIZE/2,      type: 'resize-ne', cursor: 'nesw-resize' },
            { hx: -HANDLE_SIZE/2,        hy: h - HANDLE_SIZE/2,   type: 'resize-sw', cursor: 'nesw-resize' },
          ].map(({ hx, hy, type, cursor }) => (
            <rect key={type}
              x={hx} y={hy}
              width={HANDLE_SIZE} height={HANDLE_SIZE}
              fill={theme.accent} stroke="#fff" strokeWidth={1} rx={2}
              onPointerDown={startDrag(type)}
              style={{ cursor }}
            />
          ))}
        </>
      )}
    </g>
  );
}
