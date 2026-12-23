import React, { useState, useEffect, useRef, useCallback, useMemo } from 'react';
import {
  Download, Upload, Save, LayoutTemplate, Square,
  Grid3X3, Settings, Plus, Trash2, Maximize, X, Undo2, Redo2, Copy,
  Database, ChevronUp, ChevronDown, ChevronLeft, ChevronRight, Lock, Unlock, Maximize2, RotateCcw,
  Type, Paintbrush, Layers, Bookmark, Smile, Info
} from 'lucide-react';
import { useLayoutLibrary } from './db/useLayoutLibrary';
import { validateLayoutSchema } from './lib/layoutSchema';
import { computeGridMath, computeSectionRect } from './lib/layoutMath';
import { THEMES } from './lib/themes';
import { TEMPLATES, NOTION_COLORS, DEFAULT_CONFIG, getSeedLayout } from './lib/templates';
import CANVAS_PRESETS from '../public/data/canvas-presets.json';
import { ICON_SET } from './lib/iconSet';
import { IconEls } from './lib/IconEls';
import Canvas from './components/Canvas';
import { DEVICE_PRESETS } from './components/SafeZoneOverlay';
import ExportModal from './components/ExportModal';
import TemplateGalleryModal from './components/TemplateGalleryModal';
import ConfirmDialog from './components/ConfirmDialog';
import KeyboardShortcutsPanel from './components/KeyboardShortcutsPanel';
import ToastQueue, { useToastQueue } from './components/ToastQueue';
import StatusBar from './components/StatusBar';
import ImportDropZone from './components/ImportDropZone';
import AlignmentToolbar from './components/AlignmentToolbar';
import ContextMenu from './components/ContextMenu';
import MiniMapOverlay from './components/MiniMapOverlay';
import CommandPalette from './components/CommandPalette';
import StylePresetsPanel, { useStylePresets } from './components/StylePresetsPanel';
import SectionNotesPanel from './components/SectionNotesPanel';
import GridConfigModal from './components/GridConfigModal';
import ExportPreviewModal from './components/ExportPreviewModal';
import ColorPickerPopover from './components/ColorPickerPopover';
import HistoryPanel from './components/HistoryPanel';
import SectionGrouper from './components/SectionGrouper';
import AutoLayoutSuggester from './components/AutoLayoutSuggester';
import JSZip from 'jszip';

const seedLayout = getSeedLayout();

// --- UTILS ---

const generateId = () => Math.random().toString(36).substr(2, 9);

const downloadBlob = (blob, filename) => {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  setTimeout(() => URL.revokeObjectURL(url), 100);
};

// --- MAIN APP COMPONENT ---

export default function TouchPortalDesigner() {
  const {
    isDbReady,
    dbError,
    savedLayouts,
    saveLayout,
    loadLayout,
    deleteLayout
  } = useLayoutLibrary();

  const [showSaveModal, setShowSaveModal] = useState(false);
  const [saveName, setSaveName] = useState('');
  const [dbSaving, setDbSaving] = useState(false);
  const [isGalleryOpen, setIsGalleryOpen] = useState(false);

  const [meta, setMeta] = useState(seedLayout.meta || null);
  const [config, setConfig] = useState(() => {
    const saved = localStorage.getItem('tp_config');
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        return { ...seedLayout.config, ...parsed };
      } catch (e) { /* fallback */ }
    }
    return seedLayout.config;
  });
  const [sections, setSections] = useState(seedLayout.sections);
  const [selectedIds, setSelectedIds] = useState([]);
  const [zoom, setZoom] = useState(() => {
    const saved = localStorage.getItem('tp_zoom');
    return saved ? parseFloat(saved) : 0.8;
  });
  const [dragState, setDragState] = useState(null);

  // Viewport navigation & Guides states
  const [panOffset, setPanOffset] = useState({ x: 0, y: 0 });
  const [spacePressed, setSpacePressed] = useState(false);
  const [isPanning, setIsPanning] = useState(false);
  const [isExporting, setIsExporting] = useState(false);
  const [showRulers, setShowRulers] = useState(true);
  const [showSafeZones, setShowSafeZones] = useState(false);
  const [deviceKey, setDeviceKey] = useState('none');

  // Viewport navigation & Guides refs
  const spacePressedRef = useRef(false);
  const panStartRef = useRef(null);
  const viewportRef = useRef(null);

  const [undoStack, setUndoStack] = useState([]);
  const [redoStack, setRedoStack] = useState([]);
  const [isExportOpen, setIsExportOpen] = useState(false);
  const [isShortcutsOpen, setIsShortcutsOpen] = useState(false);
  const [toast, setToast] = useState(null);

  // New UI state for 20-component additions
  const [confirmState, setConfirmState] = useState(null);
  const [isCommandPaletteOpen, setIsCommandPaletteOpen] = useState(false);
  const [contextMenu, setContextMenu] = useState(null);
  const [rubberBand, setRubberBand] = useState(null);
  const rubberBandStartRef = useRef(null);
  const [editingId, setEditingId] = useState(null);
  const [isHistoryOpen, setIsHistoryOpen] = useState(false);
  const [isGridConfigOpen, setIsGridConfigOpen] = useState(false);
  const [isExportPreviewOpen, setIsExportPreviewOpen] = useState(false);
  const [colorPickerTarget, setColorPickerTarget] = useState(null);
  const [colorPickerPos, setColorPickerPos] = useState({ x: 0, y: 0 });
  const { toasts, showToast: showToastQueued, dismissToast } = useToastQueue();
  const { presets: stylePresets, savePreset: saveStylePreset, removePreset: removeStylePreset } = useStylePresets();
  const viewportSizeRef = useRef({ w: window.innerWidth, h: window.innerHeight });
  const [openAccordions, setOpenAccordions] = useState({
    typography: true,
    background: false,
    borders: false,
    shadows: false,
    accent: false,
    icon: false,
    decorations: false,
  });
  const [cornerRadiiLinked, setCornerRadiiLinked] = useState(true);

  const renderAccordionHeader = (key, label, icon) => {
    const isOpen = openAccordions[key];
    return (
      <button
        onClick={() => setOpenAccordions(prev => ({ ...prev, [key]: !prev[key] }))}
        className="w-full flex items-center justify-between py-2.5 px-3 bg-white/5 hover:bg-white/10 rounded-lg text-xs font-semibold text-slate-300 transition-all border border-white/5"
      >
        <span className="flex items-center gap-2">
          {icon}
          {label}
        </span>
        <ChevronDown size={14} className={`transform transition-transform text-slate-500 ${isOpen ? 'rotate-180' : ''}`} />
      </button>
    );
  };

  const svgRef = useRef(null);
  const sectionsRef = useRef(sections);
  const dragStartSectionsRef = useRef(null);

  // Keep sectionsRef current for undo/redo closures
  useEffect(() => { sectionsRef.current = sections; }, [sections]);

  // Persistence
  useEffect(() => {
    localStorage.setItem('tp_config', JSON.stringify({ themeId: config.themeId, showGridLines: config.showGridLines }));
  }, [config.themeId, config.showGridLines]);

  useEffect(() => {
    localStorage.setItem('tp_zoom', zoom.toString());
  }, [zoom]);

  // Viewport navigation keyboard and mouse listeners
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.code === 'Space') {
        const active = document.activeElement;
        if (active && (
          active.tagName === 'INPUT' ||
          active.tagName === 'TEXTAREA' ||
          active.tagName === 'SELECT' ||
          active.isContentEditable
        )) {
          return;
        }
        e.preventDefault();
        setSpacePressed(true);
        spacePressedRef.current = true;
      }
    };

    const handleKeyUp = (e) => {
      if (e.code === 'Space') {
        setSpacePressed(false);
        spacePressedRef.current = false;
      }
    };

    const handleBlur = () => {
      setSpacePressed(false);
      spacePressedRef.current = false;
    };

    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('keyup', handleKeyUp);
    window.addEventListener('blur', handleBlur);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('keyup', handleKeyUp);
      window.removeEventListener('blur', handleBlur);
    };
  }, []);

  useEffect(() => {
    const viewport = viewportRef.current;
    if (!viewport) return;

    const handleWheel = (e) => {
      e.preventDefault();
      
      if (e.ctrlKey) {
        // Zoom dynamically at mouse position
        const zoomFactor = 1.1;
        const direction = e.deltaY < 0 ? 1 : -1;
        const f = direction > 0 ? zoomFactor : 1 / zoomFactor;
        
        const minZoom = 0.15;
        const maxZoom = 4.0;
        
        setZoom(prevZoom => {
          const newZoom = Math.max(minZoom, Math.min(maxZoom, prevZoom * f));
          if (newZoom === prevZoom) return prevZoom;
          
          const rect = viewport.getBoundingClientRect();
          const mx = e.clientX - rect.left;
          const my = e.clientY - rect.top;
          const dx = mx - rect.width / 2;
          const dy = my - rect.height / 2;
          
          setPanOffset(prevPan => ({
            x: dx - (dx - prevPan.x) * (newZoom / prevZoom),
            y: dy - (dy - prevPan.y) * (newZoom / prevZoom)
          }));
          
          return newZoom;
        });
      } else {
        // Pan dynamically via scrollwheel or trackpad
        setPanOffset(prev => ({
          x: prev.x - e.deltaX,
          y: prev.y - e.deltaY
        }));
      }
    };

    viewport.addEventListener('wheel', handleWheel, { passive: false });
    return () => {
      viewport.removeEventListener('wheel', handleWheel);
    };
  }, []);

  const handleViewportPointerDown = (e) => {
    const isMiddleClick = e.button === 1;
    const isSpacePan = spacePressedRef.current || spacePressed;
    
    if (isMiddleClick || isSpacePan) {
      e.preventDefault();
      setIsPanning(true);
      panStartRef.current = {
        x: e.clientX,
        y: e.clientY,
        panX: panOffset.x,
        panY: panOffset.y
      };
      e.currentTarget.setPointerCapture(e.pointerId);
    }
  };

  const handleViewportPointerMove = (e) => {
    if (!isPanning || !panStartRef.current) return;
    
    const dx = e.clientX - panStartRef.current.x;
    const dy = e.clientY - panStartRef.current.y;
    
    setPanOffset({
      x: panStartRef.current.panX + dx,
      y: panStartRef.current.panY + dy
    });
  };

  const handleViewportPointerUp = (e) => {
    if (isPanning) {
      setIsPanning(false);
      e.currentTarget.releasePointerCapture(e.pointerId);
    }
  };

  const handleViewportMouseDown = (e) => {
    if (e.button === 1) {
      e.preventDefault();
    }
  };

  const handleRecenterViewport = () => {
    setZoom(0.8);
    setPanOffset({ x: 0, y: 0 });
  };

  const selectedId = selectedIds.length === 1 ? selectedIds[0] : null;
  const activeTheme = THEMES[config.themeId] || THEMES.dark;
  const selectedSection = selectedId ? sections.find(s => s.id === selectedId) : null;

  // <input type="color"> requires valid 6-digit hex; theme.sectionBg can be 'transparent'
  const safeHex = (color) => (!color || color === 'transparent') ? '#1a1a2e' : color;

  const showToast = useCallback((msg, type = 'success') => {
    showToastQueued(msg, type);
  }, [showToastQueued]);

  const showConfirm = useCallback(({ title, message, confirmLabel = 'Confirm', isDestructive = false, onConfirm, onCancel }) => {
    setConfirmState({ title, message, confirmLabel, isDestructive, onConfirm, onCancel: onCancel || (() => setConfirmState(null)) });
  }, []);

  const handleZoomToFit = useCallback((w = config.width, h = config.height) => {
    const availW = window.innerWidth - 256 - 288 - 8;
    const availH = window.innerHeight - 56 - 48;
    setZoom(+(Math.max(0.1, Math.min(2, Math.min(availW / w, availH / h)))).toFixed(2));
    setPanOffset({ x: 0, y: 0 });
  }, [config.width, config.height]);

  // #14 overlap detection
  const overlappingIds = useMemo(() => {
    const out = new Set();
    for (let i = 0; i < sections.length; i++) {
      for (let j = i + 1; j < sections.length; j++) {
        const a = sections[i], b = sections[j];
        if (a.col < b.col + b.colSpan && a.col + a.colSpan > b.col &&
            a.row < b.row + b.rowSpan && a.row + a.rowSpan > b.row) {
          out.add(a.id); out.add(b.id);
        }
      }
    }
    return out;
  }, [sections]);

  // --- UNDO / REDO ---

  const pushUndo = useCallback(() => {
    setUndoStack(prev => [...prev.slice(-49), sectionsRef.current]);
    setRedoStack([]);
  }, []);

  const undo = useCallback(() => {
    setUndoStack(prev => {
      if (!prev.length) return prev;
      const target = prev[prev.length - 1];
      setRedoStack(r => [sectionsRef.current, ...r.slice(0, 49)]);
      setSections(target);
      return prev.slice(0, -1);
    });
  }, []);

  const redo = useCallback(() => {
    setRedoStack(prev => {
      if (!prev.length) return prev;
      const [target, ...rest] = prev;
      setUndoStack(u => [...u.slice(-49), sectionsRef.current]);
      setSections(target);
      return rest;
    });
  }, []);

  const resetHistory = () => { setUndoStack([]); setRedoStack([]); };

  // --- ACTIONS ---

  const handleAddSection = () => {
    pushUndo();
    const newSection = {
      id: generateId(),
      title: 'New Section',
      col: 0, row: 0,
      colSpan: 2, rowSpan: 2,
      color: activeTheme.accent,
    };
    setSections(prev => [...prev, newSection]);
    setSelectedIds([newSection.id]);
  };

  const handleDeleteSections = (ids) => {
    if (!ids || ids.length === 0) return;
    pushUndo();
    setSections(prev => prev.filter(s => !ids.includes(s.id)));
    setSelectedIds(prev => prev.filter(id => !ids.includes(id)));
  };

  const handleDeleteSection = (id) => {
    handleDeleteSections([id]);
  };

  const handleDuplicateSections = (ids) => {
    if (!ids || ids.length === 0) return;
    pushUndo();
    const offset = config.snapDivisor ? 1 / config.snapDivisor : 0.1;
    
    const targets = sections.filter(s => ids.includes(s.id));
    const newSections = targets.map(section => {
      let newCol = section.col + offset;
      let newRow = section.row + offset;
      if (newCol + section.colSpan > config.cols) newCol = section.col;
      if (newRow + section.rowSpan > config.rows) newRow = section.row;

      return {
        ...section,
        id: generateId(),
        col: +newCol.toFixed(10),
        row: +newRow.toFixed(10),
        title: section.title + ' Copy',
      };
    });

    setSections(prev => [...prev, ...newSections]);
    setSelectedIds(newSections.map(ns => ns.id));
  };

  const handleDuplicateSection = (id) => {
    handleDuplicateSections([id]);
  };

  // #6/#12 z-order / list reorder
  const handleReorderSection = (id, dir) => {
    pushUndo();
    setSections(prev => {
      const idx = prev.findIndex(s => s.id === id);
      const target = dir === 'up' ? idx + 1 : idx - 1;
      if (target < 0 || target >= prev.length) return prev;
      const next = [...prev];
      [next[idx], next[target]] = [next[target], next[idx]];
      return next;
    });
  };

  // #18 section lock toggle
  const handleToggleLock = (id) => {
    setSections(prev => prev.map(s => s.id === id ? { ...s, locked: !s.locked } : s));
  };

  // #20 center selection on canvas
  const handleCenterH = () => {
    if (!selectedIds.length) return;
    pushUndo();
    setSections(prev => prev.map(s => {
      if (!selectedIds.includes(s.id)) return s;
      return { ...s, col: +Math.max(0, Math.min(config.cols - s.colSpan, (config.cols - s.colSpan) / 2)).toFixed(10) };
    }));
  };

  const handleCenterV = () => {
    if (!selectedIds.length) return;
    pushUndo();
    setSections(prev => prev.map(s => {
      if (!selectedIds.includes(s.id)) return s;
      return { ...s, row: +Math.max(0, Math.min(config.rows - s.rowSpan, (config.rows - s.rowSpan) / 2)).toFixed(10) };
    }));
  };

  // --- ALIGNMENT ---
  const handleAlign = (action) => {
    if (selectedIds.length < 2) return;
    pushUndo();
    const sel = sections.filter(s => selectedIds.includes(s.id));
    const lm = computeGridMath(config);
    const rects = sel.map(s => ({ id: s.id, ...computeSectionRect(s, config, lm), s }));

    const toCol = (px) => (px - lm.marginLeft) / (lm.cellW + config.gap);
    const toRow = (px) => (px - lm.marginTop)  / (lm.cellH + config.gap);

    setSections(prev => prev.map(s => {
      if (!selectedIds.includes(s.id)) return s;
      const r = rects.find(r => r.id === s.id);
      if (!r) return s;
      let col = s.col, row = s.row;
      const minX = Math.min(...rects.map(r => r.x));
      const maxX = Math.max(...rects.map(r => r.x + r.w));
      const minY = Math.min(...rects.map(r => r.y));
      const maxY = Math.max(...rects.map(r => r.y + r.h));
      if (action === 'left')      col = toCol(minX);
      if (action === 'right')     col = toCol(maxX - r.w);
      if (action === 'centerH')   col = toCol((minX + maxX) / 2 - r.w / 2);
      if (action === 'top')       row = toRow(minY);
      if (action === 'bottom')    row = toRow(maxY - r.h);
      if (action === 'centerV')   row = toRow((minY + maxY) / 2 - r.h / 2);
      if (action === 'distributeH') {
        const sorted = [...rects].sort((a, b) => a.x - b.x);
        const gap = (maxX - minX - sorted.reduce((a, r) => a + r.w, 0)) / (sorted.length - 1);
        let cx = minX;
        sorted.forEach(sr => { if (sr.id === s.id) col = toCol(cx); cx += sr.w + gap; });
      }
      if (action === 'distributeV') {
        const sorted = [...rects].sort((a, b) => a.y - b.y);
        const gap = (maxY - minY - sorted.reduce((a, r) => a + r.h, 0)) / (sorted.length - 1);
        let cy = minY;
        sorted.forEach(sr => { if (sr.id === s.id) row = toRow(cy); cy += sr.h + gap; });
      }
      return { ...s, col: +col.toFixed(10), row: +row.toFixed(10) };
    }));
  };

  // --- GROUPING ---
  const handleGroup = () => {
    if (selectedIds.length < 2) return;
    pushUndo();
    const groupId = Math.random().toString(36).substr(2, 6);
    setSections(prev => prev.map(s => selectedIds.includes(s.id) ? { ...s, groupId } : s));
    showToast(`Grouped ${selectedIds.length} sections`);
  };

  const handleUngroup = () => {
    pushUndo();
    setSections(prev => prev.map(s => selectedIds.includes(s.id) ? { ...s, groupId: undefined } : s));
    showToast('Ungrouped');
  };

  // --- INLINE TITLE EDITOR ---
  const editingSection = editingId ? sections.find(s => s.id === editingId) : null;

  const handleSectionDoubleClick = (e, sectionId) => {
    e.stopPropagation();
    const s = sections.find(sec => sec.id === sectionId);
    if (s?.locked) return;
    setEditingId(sectionId);
    setSelectedIds([sectionId]);
  };

  const handleInlineCommit = (newTitle) => {
    if (editingId && newTitle.trim()) {
      handleUpdateSection(editingId, { title: newTitle.trim() });
    }
    setEditingId(null);
  };

  const handleInlineCancel = () => setEditingId(null);

  // --- NOTES ---
  const handleUpdateNotes = (id, notes) => {
    setSections(prev => prev.map(s => s.id === id ? { ...s, notes } : s));
  };

  // --- DRAG JSON DROP ---
  const handleDropImport = (file) => {
    const reader = new FileReader();
    reader.onload = (ev) => {
      try {
        const data = JSON.parse(ev.target.result);
        const validation = validateLayoutSchema(data);
        if (validation.valid) {
          showConfirm({
            title: 'Import Layout',
            message: `Load "${data.meta?.name || file.name}"? Current layout will be replaced.`,
            confirmLabel: 'Import',
            onConfirm: () => {
              setMeta(data.meta ?? null);
              setConfig(data.config);
              setSections(data.sections);
              setSelectedIds([]);
              resetHistory();
              setConfirmState(null);
              showToast('Layout imported');
            },
          });
        } else {
          showToast(`Invalid layout: ${validation.errors[0]}`, 'error');
        }
      } catch {
        showToast('Could not parse JSON file', 'error');
      }
    };
    reader.readAsText(file);
  };

  // --- STYLE PRESETS ---
  const handleApplyStylePreset = (preset) => {
    if (!selectedId) return;
    pushUndo();
    const updates = {};
    if (preset.color       !== undefined) updates.color       = preset.color;
    if (preset.fillColor   !== undefined) updates.fillColor   = preset.fillColor;
    if (preset.cornerRadius !== undefined) updates.cornerRadius = preset.cornerRadius;
    if (preset.icon        !== undefined) updates.icon        = preset.icon;
    handleUpdateSection(selectedId, updates);
    showToast('Style preset applied');
  };

  // --- COLOR PICKER ---
  const openColorPicker = (target, e) => {
    const rect = e.currentTarget.getBoundingClientRect();
    setColorPickerPos({ x: rect.left, y: rect.bottom + 4 });
    setColorPickerTarget(target);
  };

  // --- AUTO LAYOUT SUGGESTER ---
  const handleAddSuggested = (s) => {
    pushUndo();
    const newSection = {
      id: Math.random().toString(36).substr(2, 9),
      title: 'New Section',
      col: s.col, row: s.row,
      colSpan: s.colSpan, rowSpan: s.rowSpan,
      color: activeTheme.accent,
    };
    setSections(prev => [...prev, newSection]);
    setSelectedIds([newSection.id]);
  };

  // recordUndo=true for discrete actions (clicks); false when caller already pushed
  const handleUpdateSections = (ids, updates, { recordUndo = true } = {}) => {
    if (recordUndo) pushUndo();
    setSections(prev => prev.map(s => {
      if (!ids.includes(s.id)) return s;
      const n = { ...s, ...updates };
      if (n.col < 0) n.col = 0;
      if (n.row < 0) n.row = 0;
      if (n.colSpan < 0.05) n.colSpan = 0.05;
      if (n.rowSpan < 0.05) n.rowSpan = 0.05;
      if (n.colSpan > config.cols) n.colSpan = config.cols;
      if (n.rowSpan > config.rows) n.rowSpan = config.rows;
      if (n.col + n.colSpan > config.cols) n.col = config.cols - n.colSpan;
      if (n.row + n.rowSpan > config.rows) n.row = config.rows - n.rowSpan;
      return n;
    }));
  };

  const handleUpdateSection = (id, updates, options) => {
    handleUpdateSections([id], updates, options);
  };

  const handleBulkNudge = (direction) => {
    const step = config.snapDivisor ? 1 / config.snapDivisor : 0.05;
    let dCol = 0, dRow = 0;
    if (direction === 'left') dCol = -step;
    if (direction === 'right') dCol = step;
    if (direction === 'up') dRow = -step;
    if (direction === 'down') dRow = step;

    let minColShift = -Infinity;
    let maxColShift = Infinity;
    let minRowShift = -Infinity;
    let maxRowShift = Infinity;
    
    const selection = sections.filter(s => selectedIds.includes(s.id));
    if (selection.length === 0) return;
    
    selection.forEach(s => {
      const minCol = -s.col;
      const maxCol = config.cols - s.col - s.colSpan;
      const minRow = -s.row;
      const maxRow = config.rows - s.row - s.rowSpan;
      
      if (minCol > minColShift) minColShift = minCol;
      if (maxCol < maxColShift) maxColShift = maxCol;
      if (minRow > minRowShift) minRowShift = minRow;
      if (maxRow < maxRowShift) maxRowShift = maxRow;
    });

    dCol = Math.max(minColShift, Math.min(maxColShift, dCol));
    dRow = Math.max(minRowShift, Math.min(maxRowShift, dRow));

    if (Math.abs(dCol) > 1e-9 || Math.abs(dRow) > 1e-9) {
      pushUndo();
      setSections(prev => prev.map(s => {
        if (!selectedIds.includes(s.id)) return s;
        return {
          ...s,
          col: +(s.col + dCol).toFixed(10),
          row: +(s.row + dRow).toFixed(10)
        };
      }));
    }
  };

  // --- KEYBOARD SHORTCUTS ---

  useEffect(() => {
    const handleKeyDown = (e) => {
      // Undo / Redo — global
      if ((e.ctrlKey || e.metaKey) && e.key === 'z') {
        e.preventDefault();
        if (e.shiftKey) { redo(); } else { undo(); }
        return;
      }
      if ((e.ctrlKey || e.metaKey) && e.key === 'y') {
        e.preventDefault();
        redo();
        return;
      }

      // #2 select all
      if ((e.ctrlKey || e.metaKey) && e.key === 'a') {
        e.preventDefault();
        setSelectedIds(sections.map(s => s.id));
        return;
      }

      if (selectedIds.length === 0) return;

      const isInput = ['INPUT', 'TEXTAREA'].includes(document.activeElement.tagName) ||
                      document.activeElement.isContentEditable;
      if (isInput) return;

      if (e.key === 'Delete' || e.key === 'Backspace') {
        e.preventDefault();
        // #18 skip locked
        const unlocked = selectedIds.filter(id => !sections.find(s => s.id === id)?.locked);
        if (!unlocked.length) return;
        if (unlocked.length > 1) {
          showConfirm({ title: 'Delete Sections', message: `Delete ${unlocked.length} sections?`, confirmLabel: 'Delete', isDestructive: true, onConfirm: () => { handleDeleteSections(unlocked); setConfirmState(null); } });
        } else {
          handleDeleteSections(unlocked);
        }
        return;
      }

      // Duplicate
      if ((e.ctrlKey || e.metaKey) && e.key === 'd') {
        e.preventDefault();
        handleDuplicateSections(selectedIds);
        return;
      }

      // Help
      if ((e.ctrlKey || e.metaKey) && e.key === '/') {
        e.preventDefault();
        setIsShortcutsOpen(prev => !prev);
        return;
      }

      // Command palette
      if ((e.ctrlKey || e.metaKey) && e.key === 'k') {
        e.preventDefault();
        setIsCommandPaletteOpen(prev => !prev);
        return;
      }

      // Escape — deselect
      if (e.key === 'Escape') {
        setSelectedIds([]);
        setEditingId(null);
        setContextMenu(null);
        return;
      }

      // Arrow nudge — one snap step per press
      if (['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown'].includes(e.key)) {
        e.preventDefault();
        const step = config.snapDivisor ? 1 / config.snapDivisor : 0.05;
        
        let minColShift = -Infinity;
        let maxColShift = Infinity;
        let minRowShift = -Infinity;
        let maxRowShift = Infinity;
        
        const selection = sections.filter(s => selectedIds.includes(s.id));
        if (selection.length === 0) return;
        
        selection.forEach(s => {
          const minCol = -s.col;
          const maxCol = config.cols - s.col - s.colSpan;
          const minRow = -s.row;
          const maxRow = config.rows - s.row - s.rowSpan;
          
          if (minCol > minColShift) minColShift = minCol;
          if (maxCol < maxColShift) maxColShift = maxCol;
          if (minRow > minRowShift) minRowShift = minRow;
          if (maxRow < maxRowShift) maxRowShift = maxRow;
        });
        
        let dCol = 0;
        let dRow = 0;
        if (e.key === 'ArrowLeft')  dCol = -step;
        if (e.key === 'ArrowRight') dCol = step;
        if (e.key === 'ArrowUp')    dRow = -step;
        if (e.key === 'ArrowDown')  dRow = step;
        
        // Clamp shift
        dCol = Math.max(minColShift, Math.min(maxColShift, dCol));
        dRow = Math.max(minRowShift, Math.min(maxRowShift, dRow));
        
        if (Math.abs(dCol) > 1e-9 || Math.abs(dRow) > 1e-9) {
          pushUndo();
          setSections(prev => prev.map(s => {
            if (!selectedIds.includes(s.id)) return s;
            return {
              ...s,
              col: +(s.col + dCol).toFixed(10),
              row: +(s.row + dRow).toFixed(10)
            };
          }));
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [selectedIds, sections, config, undo, redo, pushUndo]); // eslint-disable-line react-hooks/exhaustive-deps

  // --- DRAG: client → SVG coords (accounts for zoom via getScreenCTM) ---

  const getSvgCoords = (e) => {
    const pt = svgRef.current.createSVGPoint();
    pt.x = e.clientX;
    pt.y = e.clientY;
    return pt.matrixTransform(svgRef.current.getScreenCTM().inverse());
  };

  const handleSectionContextMenu = (e, sectionId) => {
    e.preventDefault();
    e.stopPropagation();
    setSelectedIds([sectionId]);
    setContextMenu({ x: e.clientX, y: e.clientY, sectionId });
  };

  const handleSectionPointerDown = (e, sectionId, type) => {
    if (spacePressedRef.current || e.button === 1) {
      return;
    }
    if (e.button === 2) return; // right-click handled by onContextMenu
    e.stopPropagation();
    const isLocked = sectionsRef.current.find(s => s.id === sectionId)?.locked;

    let nextIds = [...selectedIds];
    if (e.shiftKey || e.ctrlKey || e.metaKey) {
      if (selectedIds.includes(sectionId)) {
        nextIds = selectedIds.filter(id => id !== sectionId);
      } else {
        nextIds = [...selectedIds, sectionId];
      }
    } else {
      if (!selectedIds.includes(sectionId)) {
        nextIds = [sectionId];
      }
    }
    setSelectedIds(nextIds);

    // #18 locked sections: selection allowed, drag/resize blocked
    if (isLocked) return;

    dragStartSectionsRef.current = sectionsRef.current;
    const svgPt = getSvgCoords(e);
    const startSections = {};
    nextIds.filter(id => !sectionsRef.current.find(s => s.id === id)?.locked).forEach(id => {
      const s = sectionsRef.current.find(sec => sec.id === id);
      if (s) startSections[id] = { col: s.col, row: s.row, colSpan: s.colSpan, rowSpan: s.rowSpan };
    });

    setDragState({
      type, sectionId,
      startSvgX: svgPt.x, startSvgY: svgPt.y,
      startSections,
    });
  };

  const handleCanvasPointerDown = (e) => {
    if (spacePressedRef.current || e.button === 1) return;
    setSelectedIds([]);
    setContextMenu(null);
    if (e.button === 0) {
      const svgPt = getSvgCoords(e);
      rubberBandStartRef.current = { x: svgPt.x, y: svgPt.y };
      setRubberBand({ x: svgPt.x, y: svgPt.y, w: 0, h: 0 });
    }
  };

  useEffect(() => {
    if (!dragState) return;

    const onMove = (e) => {
      const svgPt = getSvgCoords(e);
      const dx = svgPt.x - dragState.startSvgX;
      const dy = svgPt.y - dragState.startSvgY;
      const { cellW, cellH } = computeGridMath(config);
      const { startSections, type, sectionId } = dragState;

      const isFree = !config.snapDivisor;

      if (type === 'move') {
        let minColShift = -Infinity;
        let maxColShift = Infinity;
        let minRowShift = -Infinity;
        let maxRowShift = Infinity;

        Object.keys(startSections).forEach(id => {
          const s = startSections[id];
          minColShift = Math.max(minColShift, -s.col);
          maxColShift = Math.min(maxColShift, config.cols - s.col - s.colSpan);
          minRowShift = Math.max(minRowShift, -s.row);
          maxRowShift = Math.min(maxRowShift, config.rows - s.row - s.rowSpan);
        });

        if (isFree) {
          const dColF = dx / (cellW + config.gap);
          const dRowF = dy / (cellH + config.gap);
          const clampedDColF = Math.max(minColShift, Math.min(maxColShift, dColF));
          const clampedDRowF = Math.max(minRowShift, Math.min(maxRowShift, dRowF));

          setSections(prev => prev.map(s => {
            if (startSections[s.id]) {
              const start = startSections[s.id];
              return {
                ...s,
                col: start.col + clampedDColF,
                row: start.row + clampedDRowF
              };
            }
            return s;
          }));
        } else {
          const snapDiv = config.snapDivisor || 1;
          const dCol = Math.round(dx / ((cellW + config.gap) / snapDiv)) / snapDiv;
          const dRow = Math.round(dy / ((cellH + config.gap) / snapDiv)) / snapDiv;
          const clampedDCol = Math.max(minColShift, Math.min(maxColShift, dCol));
          const clampedDRow = Math.max(minRowShift, Math.min(maxRowShift, dRow));

          setSections(prev => prev.map(s => {
            if (startSections[s.id]) {
              const start = startSections[s.id];
              return {
                ...s,
                col: +(start.col + clampedDCol).toFixed(10),
                row: +(start.row + clampedDRow).toFixed(10)
              };
            }
            return s;
          }));
        }
      } else {
        // #5 resize: e/s/se + new nw/ne/sw handles
        const startSection = startSections[sectionId];
        if (!startSection) return;
        const updates = {};
        const snapDiv = isFree ? 0 : (config.snapDivisor || 1);
        const snapStep = snapDiv ? 1 / snapDiv : 0.05;
        const dColRaw = dx / (cellW + config.gap);
        const dRowRaw = dy / (cellH + config.gap);
        const dCol = snapDiv ? Math.round(dColRaw * snapDiv) / snapDiv : dColRaw;
        const dRow = snapDiv ? Math.round(dRowRaw * snapDiv) / snapDiv : dRowRaw;
        const fix = (n) => snapDiv ? +n.toFixed(10) : n;

        const RIGHT_EDGES  = ['resize-e',  'resize-se', 'resize-ne'];
        const BOTTOM_EDGES = ['resize-s',  'resize-se', 'resize-sw'];
        const LEFT_EDGES   = ['resize-nw', 'resize-sw', 'resize-w'];
        const TOP_EDGES    = ['resize-nw', 'resize-ne', 'resize-n'];

        if (RIGHT_EDGES.includes(type)) {
          updates.colSpan = fix(Math.max(snapStep, Math.min(config.cols - startSection.col, startSection.colSpan + dCol)));
        }
        if (BOTTOM_EDGES.includes(type)) {
          updates.rowSpan = fix(Math.max(snapStep, Math.min(config.rows - startSection.row, startSection.rowSpan + dRow)));
        }
        if (LEFT_EDGES.includes(type)) {
          const rEdge = startSection.col + startSection.colSpan;
          const newCol = fix(Math.max(0, Math.min(rEdge - snapStep, startSection.col + dCol)));
          updates.col = newCol;
          updates.colSpan = fix(rEdge - newCol);
        }
        if (TOP_EDGES.includes(type)) {
          const bEdge = startSection.row + startSection.rowSpan;
          const newRow = fix(Math.max(0, Math.min(bEdge - snapStep, startSection.row + dRow)));
          updates.row = newRow;
          updates.rowSpan = fix(bEdge - newRow);
        }

        setSections(prev => prev.map(s => s.id === sectionId ? { ...s, ...updates } : s));
      }
    };

    const onUp = () => {
      if (dragStartSectionsRef.current) {
        setUndoStack(prev => [...prev.slice(-49), dragStartSectionsRef.current]);
        setRedoStack([]);
        dragStartSectionsRef.current = null;
      }
      setDragState(null);
    };

    window.addEventListener('pointermove', onMove);
    window.addEventListener('pointerup', onUp);
    return () => {
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', onUp);
    };
  }, [dragState, config]); // eslint-disable-line react-hooks/exhaustive-deps

  // --- RUBBER BAND SELECTION ---
  useEffect(() => {
    if (!rubberBand) return;

    const onMove = (e) => {
      if (!rubberBandStartRef.current || !svgRef.current) return;
      const svgPt = getSvgCoords(e);
      const start = rubberBandStartRef.current;
      setRubberBand({ x: start.x, y: start.y, w: svgPt.x - start.x, h: svgPt.y - start.y });
    };

    const onUp = () => {
      if (rubberBandStartRef.current && svgRef.current) {
        const rb = rubberBand;
        const rx = rb.w >= 0 ? rb.x : rb.x + rb.w;
        const ry = rb.h >= 0 ? rb.y : rb.y + rb.h;
        const rw = Math.abs(rb.w);
        const rh = Math.abs(rb.h);
        if (rw > 4 && rh > 4) {
          const lm = computeGridMath(config);
          const hit = sections.filter(s => {
            const { x, y, w, h } = computeSectionRect(s, config, lm);
            return x < rx + rw && x + w > rx && y < ry + rh && y + h > ry;
          }).map(s => s.id);
          if (hit.length > 0) setSelectedIds(hit);
        }
      }
      rubberBandStartRef.current = null;
      setRubberBand(null);
    };

    window.addEventListener('pointermove', onMove);
    window.addEventListener('pointerup', onUp);
    return () => {
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', onUp);
    };
  }, [rubberBand, config, sections]); // eslint-disable-line react-hooks/exhaustive-deps

  // --- IMAGE UPLOADS ---

  const handleSectionImageUpload = (e) => {
    const file = e.target.files[0];
    if (!file || !selectedId) return;
    const reader = new FileReader();
    reader.onload = (ev) => {
      handleUpdateSection(selectedId, { image: { dataUrl: ev.target.result, fit: 'cover' } });
    };
    reader.readAsDataURL(file);
    e.target.value = null;
  };

  const handleCanvasBgImageUpload = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => {
      setConfig(prev => ({ ...prev, bgImage: { dataUrl: ev.target.result, fit: 'cover' } }));
    };
    reader.readAsDataURL(file);
    e.target.value = null;
  };

  const loadTemplate = (template) => {
    showConfirm({
      title: 'Load Template',
      message: 'Replace current layout with this template? Unsaved changes will be lost.',
      confirmLabel: 'Load Template',
      isDestructive: false,
      onConfirm: () => {
        setMeta(null);
        setConfig(template.config);
        setSections(template.sections);
        setSelectedIds([]);
        resetHistory();
        setConfirmState(null);
      },
    });
  };

  // --- SQLITE DATABASE OPERATIONS ---

  const capturePreviewBlob = () => {
    return new Promise((resolve) => {
      if (!svgRef.current) {
        resolve(null);
        return;
      }
      const currentSelectedIds = [...selectedIds];
      setSelectedIds([]);
      // Brief delay to allow selection borders to be stripped from DOM before render
      setTimeout(() => {
        try {
          const svgData = new XMLSerializer().serializeToString(svgRef.current);
          const blob = new Blob([svgData], { type: 'image/svg+xml;charset=utf-8' });
          const url = URL.createObjectURL(blob);
          const canvas = document.createElement('canvas');

          // Downscale the preview to 320x180 to save database space (efficient OPFS storage)
          canvas.width = 320;
          canvas.height = 180;
          const ctx = canvas.getContext('2d');
          const img = new Image();
          img.onload = () => {
            ctx.fillStyle = activeTheme.bg;
            ctx.fillRect(0, 0, canvas.width, canvas.height);
            ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
            URL.revokeObjectURL(url);
            canvas.toBlob((pngBlob) => {
              setSelectedIds(currentSelectedIds);
              resolve(pngBlob);
            }, 'image/png');
          };
          img.onerror = () => {
            URL.revokeObjectURL(url);
            setSelectedIds(currentSelectedIds);
            resolve(null);
          };
          img.src = url;
        } catch (err) {
          console.error('Failed to capture preview blob:', err);
          setSelectedIds(currentSelectedIds);
          resolve(null);
        }
      }, 50);
    });
  };

  const handleSaveToDb = async (e) => {
    e.preventDefault();
    if (!saveName.trim()) return;
    setDbSaving(true);
    try {
      const layoutId = generateId();
      const previewBlob = await capturePreviewBlob();
      await saveLayout(layoutId, saveName.trim(), config, sections, previewBlob);
      showToast(`"${saveName.trim()}" saved to library`);
      setSaveName('');
      setShowSaveModal(false);
    } catch (err) {
      alert(`Error saving layout to SQLite: ${err.message}`);
    } finally {
      setDbSaving(false);
    }
  };

  const handleLoadFromDb = async (layoutId) => {
    try {
      const data = await loadLayout(layoutId);
      if (data && data.layout) {
        setMeta(data.layout.meta || { name: data.layout.title, description: 'SQLite Local Storage' });
        setConfig(data.layout.config);
        setSections(data.layout.sections);
        setSelectedIds([]);
        resetHistory();
      } else {
        alert('Could not load layout details.');
      }
    } catch (err) {
      alert(`Error loading layout: ${err.message}`);
    }
  };

  const handleDeleteFromDb = async (e, layoutId, title) => {
    e.stopPropagation();
    showConfirm({
      title: 'Delete Layout',
      message: `Delete "${title}" from the library? This cannot be undone.`,
      confirmLabel: 'Delete',
      isDestructive: true,
      onConfirm: async () => {
        setConfirmState(null);
        try {
          await deleteLayout(layoutId);
        } catch (err) {
          alert(`Error deleting layout: ${err.message}`);
        }
      },
    });
  };

  const handleSelectLayoutFromGallery = (layout) => {
    showConfirm({
      title: 'Load Layout',
      message: `Replace current canvas with "${layout.title || layout.name}"?`,
      confirmLabel: 'Load',
      onConfirm: () => {
        setMeta(layout.meta || { name: layout.title || layout.name, description: 'Loaded from Gallery' });
        setConfig(layout.config);
        setSections(layout.sections);
        setSelectedIds([]);
        resetHistory();
        setIsGalleryOpen(false);
        setConfirmState(null);
      },
    });
  };

  const handleExportBackupZIP = async () => {
    if (!savedLayouts || savedLayouts.length === 0) {
      alert("No custom layouts to export.");
      return;
    }

    try {
      const zip = new JSZip();
      
      savedLayouts.forEach((layout) => {
        const cleanLayout = {
          id: layout.id,
          title: layout.title,
          config: layout.config,
          sections: layout.sections,
          updatedAt: layout.updatedAt
        };
        
        const fileName = `${layout.title.replace(/[^a-z0-9]/gi, '_').toLowerCase()}_${layout.id}.json`;
        zip.file(`layouts/${fileName}`, JSON.stringify(cleanLayout, null, 2));
      });

      const manifest = {
        exportedAt: Date.now(),
        layoutCount: savedLayouts.length,
        version: "1.0.0"
      };
      zip.file('manifest.json', JSON.stringify(manifest, null, 2));

      const blob = await zip.generateAsync({ type: 'blob' });
      downloadBlob(blob, 'touch-portal-layouts-backup.zip');
    } catch (err) {
      console.error("ZIP export failed:", err);
      alert(`Export failed: ${err.message}`);
    }
  };

  const handleImportBackupZIP = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    try {
      const zip = await JSZip.loadAsync(file);
      const layoutFiles = [];

      zip.forEach((relativePath, fileEntry) => {
        if (relativePath.endsWith('.json') && !relativePath.endsWith('manifest.json')) {
          layoutFiles.push(fileEntry);
        }
      });

      if (layoutFiles.length === 0) {
        alert("No layout JSON files found in the ZIP backup.");
        e.target.value = null;
        return;
      }

      let importCount = 0;
      let failCount = 0;

      for (const fileEntry of layoutFiles) {
        try {
          const contentStr = await fileEntry.async('string');
          const data = JSON.parse(contentStr);
          const validation = validateLayoutSchema(data);

          if (validation.valid) {
            const layoutId = data.id || generateId();
            const title = data.title || data.meta?.name || 'Imported Layout';
            
            await saveLayout(layoutId, title, data.config, data.sections);
            importCount++;
          } else {
            console.error(`Invalid layout schema for file ${fileEntry.name}:`, validation.errors);
            failCount++;
          }
        } catch (fileErr) {
          console.error(`Failed to process zip file entry ${fileEntry.name}:`, fileErr);
          failCount++;
        }
      }

      if (importCount > 0) {
        alert(`Successfully imported ${importCount} layouts!${failCount > 0 ? ` (${failCount} failed to import)` : ''}`);
      } else {
        alert("No valid layouts could be imported from the ZIP archive.");
      }
    } catch (err) {
      console.error("ZIP import failed:", err);
      alert(`Import failed: ${err.message}`);
    } finally {
      e.target.value = null;
    }
  };

  // --- EXPORT ---

  const exportPNG = () => {
    if (!svgRef.current) return;
    const currentSelectedIds = [...selectedIds];
    setSelectedIds([]);
    setIsExporting(true);
    setTimeout(() => {
      const svgData = new XMLSerializer().serializeToString(svgRef.current);
      const blob = new Blob([svgData], { type: 'image/svg+xml;charset=utf-8' });
      const url = URL.createObjectURL(blob);
      const dpr = config.exportDPR || 1;
      const canvas = document.createElement('canvas');
      canvas.width = config.width * dpr;
      canvas.height = config.height * dpr;
      const ctx = canvas.getContext('2d');
      const img = new Image();
      img.onload = () => {
        if (!config.transparentBg) {
          ctx.fillStyle = activeTheme.bg;
          ctx.fillRect(0, 0, canvas.width, canvas.height);
        }
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        URL.revokeObjectURL(url);
        const pngUrl = canvas.toDataURL('image/png');
        const a = document.createElement('a');
        a.href = pngUrl;
        a.download = 'touch-portal-wireframe.png';
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        setSelectedIds(currentSelectedIds);
        setIsExporting(false);
      };
      img.onerror = () => {
        URL.revokeObjectURL(url);
        setSelectedIds(currentSelectedIds);
        setIsExporting(false);
        alert('PNG export failed.');
      };
      img.src = url;
    }, 50);
  };

  const exportSVG = () => {
    if (!svgRef.current) return;
    const currentSelectedIds = [...selectedIds];
    setSelectedIds([]);
    setIsExporting(true);
    setTimeout(() => {
      const svgData = new XMLSerializer().serializeToString(svgRef.current);
      downloadBlob(new Blob([svgData], { type: 'image/svg+xml;charset=utf-8' }), 'touch-portal-wireframe.svg');
      setSelectedIds(currentSelectedIds);
      setIsExporting(false);
    }, 50);
  };

  const exportJSON = () => {
    const layout = meta ? { meta, config, sections } : { config, sections };
    downloadBlob(new Blob([JSON.stringify(layout, null, 2)], { type: 'application/json' }), 'tp-wireframe-layout.json');
  };

  const handleFileUpload = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (event) => {
      try {
        const data = JSON.parse(event.target.result);
        const validation = validateLayoutSchema(data);
        if (validation.valid) {
          setMeta(data.meta ?? null);
          setConfig(data.config);
          setSections(data.sections);
          setSelectedIds([]);
          resetHistory();
        } else {
          alert(`Invalid layout file:\n- ${validation.errors.join('\n- ')}`);
        }
      } catch {
        alert('Invalid JSON file: Failed to parse.');
      }
    };
    reader.readAsText(file);
    e.target.value = null;
  };

  // Clamp sections when grid dimensions change
  useEffect(() => {
    setSections(prev => prev.map(s => {
      let n = { ...s };
      let changed = false;
      if (n.col < 0) { n.col = 0; changed = true; }
      if (n.row < 0) { n.row = 0; changed = true; }
      if (n.col + n.colSpan > config.cols) {
        if (n.colSpan > config.cols) n.colSpan = config.cols;
        n.col = config.cols - n.colSpan;
        changed = true;
      }
      if (n.row + n.rowSpan > config.rows) {
        if (n.rowSpan > config.rows) n.rowSpan = config.rows;
        n.row = config.rows - n.rowSpan;
        changed = true;
      }
      return changed ? n : s;
    }));
  }, [config.cols, config.rows]);

  // --- RENDER ---

  const isFreeSnap = config.snapDivisor === 0;
  const snapDivisor = isFreeSnap ? 0 : (config.snapDivisor || 1);
  const snapStep = snapDivisor ? 1 / snapDivisor : 0.01;

  return (
    <div className="flex flex-col h-screen mesh-gradient-bg text-slate-200 font-sans overflow-hidden">

      {/* TOP TOOLBAR */}
      <header className="h-14 glass-panel border-t-0 border-x-0 flex items-center justify-between px-4 shrink-0 z-10">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded bg-violet-600 flex items-center justify-center shadow-lg shadow-violet-600/30">
            <LayoutTemplate size={18} className="text-white" />
          </div>
          <div>
            <h1 className="text-sm font-semibold text-white tracking-wide">TP Zone Builder</h1>
            <p className="text-[10px] text-slate-400 font-medium tracking-wide">Grid Background Planner</p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          {/* Undo / Redo */}
          <div className="flex items-center gap-0.5">
            <button
              onClick={undo}
              disabled={undoStack.length === 0}
              title="Undo (Ctrl+Z)"
              className="p-1.5 rounded text-slate-400 hover:text-white hover:bg-white/5 border border-transparent hover:border-white/5 disabled:opacity-20 disabled:cursor-not-allowed disabled:hover:bg-transparent disabled:hover:border-transparent transition-all"
            >
              <Undo2 size={15} />
            </button>
            <button
              onClick={redo}
              disabled={redoStack.length === 0}
              title="Redo (Ctrl+Shift+Z)"
              className="p-1.5 rounded text-slate-400 hover:text-white hover:bg-white/5 border border-transparent hover:border-white/5 disabled:opacity-20 disabled:cursor-not-allowed disabled:hover:bg-transparent disabled:hover:border-transparent transition-all"
            >
              <Redo2 size={15} />
            </button>
          </div>
          <div className="w-px h-5 bg-white/10 mx-1" />

          {/* #16 snap divisor quick picker */}
          <div className="flex items-center" title="Snap resolution">
            {[[0,'~'],[1,'1'],[2,'½'],[4,'¼'],[8,'⅛']].map(([d, label]) => (
              <button key={d}
                onClick={() => setConfig(prev => ({ ...prev, snapDivisor: d }))}
                title={d === 0 ? 'Free movement' : `Snap 1/${d} cell`}
                className={`px-2 py-1 text-[10px] font-mono transition-all border-y border-r first:border-l first:rounded-l last:rounded-r ${
                  config.snapDivisor === d
                    ? 'bg-violet-600/80 text-white border-violet-500/50'
                    : 'bg-white/5 text-slate-400 hover:text-white hover:bg-white/10 border-white/10'
                }`}
              >{label}</button>
            ))}
          </div>
          <div className="w-px h-5 bg-white/10 mx-1" />

          <label className="flex items-center gap-2 px-3 py-1.5 text-xs font-medium bg-white/5 hover:bg-white/10 border border-white/5 hover:border-white/10 text-slate-300 hover:text-white rounded-lg cursor-pointer transition-all">
            <Upload size={14} /> Import JSON
            <input type="file" accept=".json" className="hidden" onChange={handleFileUpload} />
          </label>
          {/* #8 renamed to Export JSON */}
          <button onClick={exportJSON} className="flex items-center gap-2 px-3 py-1.5 text-xs font-medium bg-white/5 hover:bg-white/10 border border-white/5 hover:border-white/10 text-slate-300 hover:text-white rounded-lg transition-all">
            <Save size={14} /> Export JSON
          </button>
          <div className="w-px h-5 bg-white/10 mx-1"></div>
          <button onClick={exportSVG} className="flex items-center gap-2 px-3 py-1.5 text-xs font-medium bg-white/5 hover:bg-white/10 border border-white/5 hover:border-white/10 text-slate-300 hover:text-white rounded-lg transition-all">
            <Download size={14} /> SVG
          </button>
          <button onClick={exportPNG} className="flex items-center gap-2 px-4 py-1.5 text-xs font-semibold bg-violet-600/90 hover:bg-violet-600 text-white rounded-lg transition-all shadow-lg shadow-violet-500/10 hover:shadow-violet-500/20">
            <Download size={14} /> Export PNG
          </button>
        </div>
      </header>

      {/* MAIN WORKSPACE */}
      <div className="flex flex-1 overflow-hidden">

        {/* LEFT SIDEBAR */}
        <aside className="w-64 glass-panel border-y-0 border-l-0 flex flex-col shrink-0 overflow-y-auto">
          <div className="p-4 border-b border-white/5">
            <button
              onClick={handleAddSection}
              className="w-full flex items-center justify-center gap-2 px-4 py-2 bg-white/5 hover:bg-white/10 border border-white/5 hover:border-white/10 rounded-lg text-sm font-medium transition-all duration-200"
            >
              <Plus size={16} /> Add New Section
            </button>
          </div>

          <div className="p-4 border-b border-white/5">
            <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-3 flex items-center gap-2">
              <Square size={12} /> Elements ({sections.length})
            </h3>
            <div className="flex flex-col gap-1">
              {sections.map((s, idx) => (
                <div
                  key={s.id}
                  onClick={(e) => {
                    let nextIds = [...selectedIds];
                    if (e.shiftKey || e.ctrlKey || e.metaKey) {
                      nextIds = selectedIds.includes(s.id) ? selectedIds.filter(id => id !== s.id) : [...selectedIds, s.id];
                    } else {
                      nextIds = [s.id];
                    }
                    setSelectedIds(nextIds);
                  }}
                  className={`flex items-center justify-between px-2 py-1.5 rounded-lg text-sm cursor-pointer border transition-all ${
                    selectedIds.includes(s.id)
                      ? 'bg-violet-600/15 border-violet-500/30 text-violet-200 shadow-sm shadow-violet-600/10'
                      : overlappingIds.has(s.id)
                        ? 'bg-transparent border-amber-500/20 text-slate-400 hover:bg-white/5'
                        : 'bg-transparent border-transparent hover:bg-white/5 text-slate-400 hover:text-slate-200'
                  }`}
                >
                  <div className="flex items-center gap-2 truncate min-w-0">
                    {/* #17 color tooltip */}
                    {s.icon && ICON_SET[s.icon] ? (
                      <IconEls name={s.icon} width={13} height={13} stroke={s.color || activeTheme.text} strokeWidth={2.5} style={{ flexShrink: 0 }} />
                    ) : (
                      <div className="w-2 h-2 rounded-full shrink-0" title={s.color || 'No accent'} style={{ backgroundColor: s.color || activeTheme.text }} />
                    )}
                    <span className="truncate text-xs">{s.title}</span>
                    {/* #18 lock indicator */}
                    {s.locked && <Lock size={10} className="text-amber-400 shrink-0" />}
                    {/* #14 overlap indicator */}
                    {overlappingIds.has(s.id) && <span className="text-[9px] text-amber-400 shrink-0" title="Overlaps another section">⚠</span>}
                  </div>
                  <div className="flex items-center gap-0.5 shrink-0 ml-1">
                    {/* #12 reorder (= z-order) */}
                    <button onClick={(e) => { e.stopPropagation(); handleReorderSection(s.id, 'down'); }} disabled={idx === 0}
                      className="p-1 text-slate-600 hover:text-slate-300 disabled:opacity-20 transition-colors" title="Move back (lower z)">
                      <ChevronDown size={11} />
                    </button>
                    <button onClick={(e) => { e.stopPropagation(); handleReorderSection(s.id, 'up'); }} disabled={idx === sections.length - 1}
                      className="p-1 text-slate-600 hover:text-slate-300 disabled:opacity-20 transition-colors" title="Bring forward (higher z)">
                      <ChevronUp size={11} />
                    </button>
                    {selectedIds.includes(s.id) && (
                      <>
                        <button onClick={(e) => { e.stopPropagation(); handleDuplicateSection(s.id); }} className="p-1 text-slate-500 hover:text-violet-400 transition-colors" title="Duplicate (Ctrl+D)">
                          <Copy size={11} />
                        </button>
                        <button onClick={(e) => { e.stopPropagation(); handleDeleteSection(s.id); }} className="p-1 text-slate-500 hover:text-red-400 transition-colors" title="Delete (Del)">
                          <Trash2 size={11} />
                        </button>
                      </>
                    )}
                  </div>
                </div>
              ))}
              {sections.length === 0 && (
                <div className="text-center py-4 text-xs text-slate-600 border border-dashed border-slate-800 rounded">
                  Canvas is empty. Add a section to start.
                </div>
              )}
            </div>
          </div>

          {/* LIBRARY & BACKUPS PANEL */}
          <div className="p-4 border-b border-white/5 bg-black/15">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-xs font-bold text-slate-300 uppercase tracking-wider flex items-center gap-2">
                <Database size={12} className="text-violet-400" /> Layout Library
              </h3>
              <div className="flex items-center gap-1.5">
                {isDbReady ? (
                  <span className="w-2 h-2 rounded-full bg-emerald-500 shadow-[0_0_8px_rgba(16,185,129,0.5)]" title="SQLite OPFS Active"></span>
                ) : (
                  <span className="w-2 h-2 rounded-full bg-amber-500 animate-pulse shadow-[0_0_8px_rgba(245,158,11,0.5)]" title="Using LocalStorage Fallback"></span>
                )}
              </div>
            </div>

            {dbError && (
              <div className="text-[10px] text-red-400 bg-red-950/40 border border-red-900/50 rounded p-2 mb-3">
                Database Error: {dbError}
              </div>
            )}

            <div className="flex flex-col gap-2">
              <button
                onClick={() => setIsGalleryOpen(true)}
                className="w-full flex items-center justify-center gap-2 px-4 py-2.5 bg-violet-600/90 hover:bg-violet-600 text-white text-xs font-semibold rounded-lg transition-all shadow-lg shadow-violet-500/10 hover:shadow-violet-500/20"
              >
                <LayoutTemplate size={14} /> Open Template Gallery
                {savedLayouts.length > 0 && (
                  <span className="ml-1 px-1.5 py-0.5 text-[10px] bg-violet-800 text-violet-100 rounded-full font-bold">
                    {savedLayouts.length}
                  </span>
                )}
              </button>

              {showSaveModal ? (
                <form onSubmit={handleSaveToDb} className="flex flex-col gap-2 bg-black/20 border border-white/10 p-2.5 rounded-lg mt-1">
                  <input
                    type="text"
                    placeholder="Layout name..."
                    value={saveName}
                    onChange={(e) => setSaveName(e.target.value)}
                    className="w-full text-xs px-2.5 py-1.5 bg-black/35 border border-white/10 rounded focus:border-violet-500/50 outline-none text-slate-200"
                    autoFocus
                    required
                  />
                  <div className="flex items-center gap-1.5 justify-end">
                    <button
                      type="button"
                      onClick={() => setShowSaveModal(false)}
                      className="text-[10px] px-2 py-1 text-slate-400 hover:text-white"
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      disabled={dbSaving}
                      className="text-[10px] px-2.5 py-1 bg-violet-600 hover:bg-violet-500 disabled:opacity-50 text-white rounded font-medium"
                    >
                      {dbSaving ? 'Saving...' : 'Confirm'}
                    </button>
                  </div>
                </form>
              ) : (
                <button
                  onClick={() => setShowSaveModal(true)}
                  className="w-full flex items-center justify-center gap-1.5 px-3 py-2 border border-white/5 hover:border-white/10 hover:bg-white/5 text-xs font-semibold text-slate-300 rounded-lg transition-all"
                >
                  <Save size={12} /> Save Current Layout
                </button>
              )}
            </div>

            <div className="h-px bg-white/5 my-4"></div>

            <div className="space-y-3">
              <h4 className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Library Backups</h4>
              <div className="grid grid-cols-2 gap-2">
                <button
                  onClick={handleExportBackupZIP}
                  className="flex items-center justify-center gap-1 px-2.5 py-1.5 bg-white/5 border border-white/5 hover:border-white/10 hover:bg-white/10 text-[10px] font-semibold text-slate-300 rounded-lg transition-all"
                  title="Export entire library as a ZIP bundle"
                >
                  <Download size={11} /> Export ZIP
                </button>
                <label
                  className="flex items-center justify-center gap-1 px-2.5 py-1.5 bg-white/5 border border-white/5 hover:border-white/10 hover:bg-white/10 text-[10px] font-semibold text-slate-300 rounded-lg cursor-pointer transition-all"
                  title="Import layout files from a ZIP bundle"
                >
                  <Upload size={11} /> Import ZIP
                  <input
                    type="file"
                    accept=".zip"
                    className="hidden"
                    onChange={handleImportBackupZIP}
                  />
                </label>
              </div>
            </div>
          </div>
        </aside>

        {/* CENTER: Canvas */}
        {/* #15 dot-grid scales with zoom */}
        <main
          ref={viewportRef}
          onPointerDown={handleViewportPointerDown}
          onPointerMove={handleViewportPointerMove}
          onPointerUp={handleViewportPointerUp}
          onPointerLeave={handleViewportPointerUp}
          onMouseDown={handleViewportMouseDown}
          className="flex-1 bg-transparent relative overflow-hidden flex items-center justify-center select-none"
          style={{
            backgroundImage: 'radial-gradient(rgba(255,255,255,0.07) 1px, transparent 1px)',
            backgroundSize: `${Math.max(8, 24 * zoom)}px ${Math.max(8, 24 * zoom)}px`,
            cursor: isPanning ? 'grabbing' : (spacePressed ? 'grab' : 'default')
          }}
        >

          <div className="absolute bottom-4 left-4 flex items-center gap-1 bg-[#10111a]/70 border border-white/5 backdrop-blur-md rounded-xl p-1 shadow-2xl z-20">
            <button onClick={() => setZoom(z => Math.max(0.2, z - 0.1))} className="p-1.5 hover:bg-white/5 rounded-lg text-slate-400 hover:text-white transition-all"><MinusIcon size={16} /></button>
            <span className="text-xs font-mono w-12 text-center text-slate-300 font-medium">{Math.round(zoom * 100)}%</span>
            <button onClick={() => setZoom(z => Math.min(2, z + 0.1))} className="p-1.5 hover:bg-white/5 rounded-lg text-slate-400 hover:text-white transition-all"><Plus size={16} /></button>
            <div className="w-px h-4 bg-white/10 mx-1" />
            <button onClick={handleRecenterViewport} className="p-1.5 hover:bg-white/5 rounded-lg text-slate-400 hover:text-white transition-all" title="Recenter Viewport"><RotateCcw size={16} /></button>
            {/* #3 zoom-to-fit */}
            <button onClick={() => handleZoomToFit()} className="p-1.5 hover:bg-white/5 rounded-lg text-slate-400 hover:text-white transition-all" title="Fit to viewport"><Maximize2 size={16} /></button>
          </div>

          <div
            className={`${(isPanning || dragState) ? '' : 'transition-transform duration-200'} origin-center shadow-[0_25px_60px_-15px_rgba(0,0,0,0.65)] rounded-lg overflow-hidden border border-white/5`}
            style={{
              transform: `translate(${panOffset.x}px, ${panOffset.y}px) scale(${zoom})`,
              width: config.width,
              height: config.height,
              backgroundColor: activeTheme.bg,
            }}
          >
            <Canvas
              ref={svgRef}
              config={config}
              sections={sections}
              theme={activeTheme}
              selectedIds={selectedIds}
              isDragging={!!dragState}
              onSectionPointerDown={handleSectionPointerDown}
              onCanvasPointerDown={handleCanvasPointerDown}
              isExporting={isExporting}
              showRulers={showRulers}
              showSafeZones={showSafeZones}
              deviceKey={deviceKey}
              dragState={dragState}
              spacePressed={spacePressed}
              isPanning={isPanning}
            />
          </div>
        </main>

        {/* RIGHT SIDEBAR */}
        <aside className="w-72 glass-panel border-y-0 border-r-0 flex flex-col shrink-0 overflow-y-auto">

          {/* SECTION PROPERTIES */}
          {selectedIds.length > 1 ? (
            <div className="p-4 border-b border-white/5">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-xs font-bold text-violet-400 uppercase tracking-wider flex items-center gap-2">
                  <Settings size={12} /> Bulk Editor
                </h3>
                <button
                  onClick={() => setSelectedIds([])}
                  className="text-xs text-slate-500 hover:text-slate-300 transition-colors flex items-center gap-1"
                  title="Clear Selection"
                >
                  <X size={12} /> Clear
                </button>
              </div>

              <div className="bg-white/5 rounded-lg p-3 mb-4 border border-white/5">
                <span className="text-xs font-medium text-slate-300">
                  {selectedIds.length} items selected
                </span>
              </div>

              <div className="space-y-4">
                {/* Position nudge shifter */}
                <div>
                  <label className="block text-xs text-slate-500 mb-2">Shift Selection</label>
                  <div className="flex items-center justify-center gap-1.5 py-1">
                    <div className="grid grid-cols-3 gap-1 w-28">
                      <div />
                      <button
                        onClick={() => handleBulkNudge('up')}
                        title="Shift Up"
                        className="w-8 h-8 rounded-lg bg-white/5 hover:bg-white/10 text-slate-300 hover:text-white flex items-center justify-center transition-all border border-white/10"
                      >
                        <ChevronUp size={16} />
                      </button>
                      <div />
                      <button
                        onClick={() => handleBulkNudge('left')}
                        title="Shift Left"
                        className="w-8 h-8 rounded-lg bg-white/5 hover:bg-white/10 text-slate-300 hover:text-white flex items-center justify-center transition-all border border-white/10"
                      >
                        <ChevronLeft size={16} />
                      </button>
                      <div className="w-8 h-8 rounded-lg bg-white/5 border border-transparent flex items-center justify-center text-slate-500">
                        <Grid3X3 size={14} />
                      </div>
                      <button
                        onClick={() => handleBulkNudge('right')}
                        title="Shift Right"
                        className="w-8 h-8 rounded-lg bg-white/5 hover:bg-white/10 text-slate-300 hover:text-white flex items-center justify-center transition-all border border-white/10"
                      >
                        <ChevronRight size={16} />
                      </button>
                      <div />
                      <button
                        onClick={() => handleBulkNudge('down')}
                        title="Shift Down"
                        className="w-8 h-8 rounded-lg bg-white/5 hover:bg-white/10 text-slate-300 hover:text-white flex items-center justify-center transition-all border border-white/10"
                      >
                        <ChevronDown size={16} />
                      </button>
                      <div />
                    </div>
                  </div>
                </div>

                {/* Bulk Accordions */}
                {(() => {
                  const firstSelected = sections.find(s => selectedIds.includes(s.id)) || {};
                  return (
                    <div className="space-y-2">
                      
                      {/* Typography */}
                      {renderAccordionHeader('typography', 'Text & Typography', <Type size={13} className="text-violet-400" />)}
                      {openAccordions.typography && (
                        <div className="p-3 bg-white/2.5 rounded-lg border border-white/5 space-y-3 mb-2">
                          <div>
                            <label className="block text-[11px] font-semibold text-slate-400 mb-1">Font Family</label>
                            <select
                              value={firstSelected.fontFamily || 'outfit'}
                              onChange={(e) => handleUpdateSections(selectedIds, { fontFamily: e.target.value })}
                              className="w-full premium-select"
                            >
                              <option value="outfit">Outfit (Modern)</option>
                              <option value="monospace">JetBrains Mono (Console)</option>
                              <option value="serif">Playfair Display (Serif)</option>
                            </select>
                          </div>
                          <div>
                            <label className="block text-[11px] font-semibold text-slate-400 mb-1">Title Alignment</label>
                            <select
                              value={firstSelected.titleAlignment || 'left'}
                              onChange={(e) => handleUpdateSections(selectedIds, { titleAlignment: e.target.value })}
                              className="w-full premium-select"
                            >
                              <option value="left">Left Align</option>
                              <option value="center">Center Align</option>
                              <option value="right">Right Align</option>
                            </select>
                          </div>
                          <div>
                            <label className="flex items-center justify-between text-[11px] font-semibold text-slate-400 mb-1">
                              Title Size <span>{firstSelected.titleSize ?? 14}px</span>
                            </label>
                            <input
                              type="range" min="10" max="24" step="1"
                              value={firstSelected.titleSize ?? 14}
                              onPointerDown={pushUndo}
                              onChange={(e) => handleUpdateSections(selectedIds, { titleSize: parseInt(e.target.value) }, { recordUndo: false })}
                              className="w-full premium-range"
                            />
                          </div>
                          <div>
                            <label className="block text-[11px] font-semibold text-slate-400 mb-1">Title Weight</label>
                            <select
                              value={firstSelected.titleWeight || '600'}
                              onChange={(e) => handleUpdateSections(selectedIds, { titleWeight: e.target.value })}
                              className="w-full premium-select"
                            >
                              <option value="400">Normal (400)</option>
                              <option value="600">Semibold (600)</option>
                              <option value="700">Bold (700)</option>
                              <option value="900">Black (900)</option>
                            </select>
                          </div>
                          <div>
                            <label className="block text-[11px] font-semibold text-slate-400 mb-1">Title Casing</label>
                            <select
                              value={firstSelected.titleCase || 'uppercase'}
                              onChange={(e) => handleUpdateSections(selectedIds, { titleCase: e.target.value })}
                              className="w-full premium-select"
                            >
                              <option value="normal">Normal Case</option>
                              <option value="uppercase">UPPERCASE</option>
                              <option value="lowercase">lowercase</option>
                              <option value="capitalize">Capitalize</option>
                            </select>
                          </div>
                          <div>
                            <label className="flex items-center justify-between text-[11px] font-semibold text-slate-400 mb-1">
                              Title Opacity <span>{Math.round((firstSelected.titleOpacity ?? 0.9) * 100)}%</span>
                            </label>
                            <input
                              type="range" min="0.1" max="1.0" step="0.05"
                              value={firstSelected.titleOpacity ?? 0.9}
                              onPointerDown={pushUndo}
                              onChange={(e) => handleUpdateSections(selectedIds, { titleOpacity: parseFloat(e.target.value) }, { recordUndo: false })}
                              className="w-full premium-range"
                            />
                          </div>
                          <div>
                            <label className="flex items-center justify-between text-[11px] font-semibold text-slate-400 mb-1">
                              Subtitle Opacity <span>{Math.round((firstSelected.subtitleOpacity ?? 0.6) * 100)}%</span>
                            </label>
                            <input
                              type="range" min="0.1" max="1.0" step="0.05"
                              value={firstSelected.subtitleOpacity ?? 0.6}
                              onPointerDown={pushUndo}
                              onChange={(e) => handleUpdateSections(selectedIds, { subtitleOpacity: parseFloat(e.target.value) }, { recordUndo: false })}
                              className="w-full premium-range"
                            />
                          </div>
                          <label className="flex items-center gap-2 cursor-pointer select-none py-1">
                            <input
                              type="checkbox"
                              checked={!!firstSelected.blinkingCursor}
                              onChange={(e) => handleUpdateSections(selectedIds, { blinkingCursor: e.target.checked })}
                              className="rounded bg-white/5 border-white/10 text-violet-500 focus:ring-0 focus:ring-offset-0"
                            />
                            <span className="text-xs text-slate-300">Show Terminal Cursor (_)</span>
                          </label>
                        </div>
                      )}

                      {/* Backgrounds & Fills */}
                      {renderAccordionHeader('background', 'Background & Fills', <Paintbrush size={13} className="text-blue-400" />)}
                      {openAccordions.background && (
                        <div className="p-3 bg-white/2.5 rounded-lg border border-white/5 space-y-3 mb-2">
                          <div>
                            <label className="block text-[11px] font-semibold text-slate-400 mb-1">Fill Mode</label>
                            <select
                              value={firstSelected.fillMode || 'solid'}
                              onChange={(e) => handleUpdateSections(selectedIds, { fillMode: e.target.value })}
                              className="w-full premium-select"
                            >
                              <option value="solid">Solid Color</option>
                              <option value="gradient-v">Vertical Gradient</option>
                              <option value="gradient-h">Horizontal Gradient</option>
                              <option value="gradient-d">Diagonal Gradient</option>
                              <option value="gradient-r">Radial Gradient</option>
                              <option value="glass">Frosted Glass</option>
                              <option value="hatch-diag">Diagonal Hatching</option>
                              <option value="hatch-vert">Vertical Hatching</option>
                              <option value="dots">Dot Matrix</option>
                              <option value="honeycomb">Honeycomb Grid</option>
                              <option value="perforated">Perforated Plate</option>
                              <option value="waves">Wave Pattern</option>
                            </select>
                          </div>
                          <div>
                            <label className="block text-[11px] font-semibold text-slate-400 mb-1">Fill Color (Start)</label>
                            <div className="flex items-center gap-2">
                              <input
                                type="color"
                                value={firstSelected.fillColor ?? safeHex(activeTheme.sectionBg)}
                                onPointerDown={pushUndo}
                                onChange={(e) => handleUpdateSections(selectedIds, { fillColor: e.target.value }, { recordUndo: false })}
                                className="w-8 h-8 rounded-lg cursor-pointer border-0 bg-transparent p-0 shrink-0"
                              />
                              {firstSelected.fillColor ? (
                                <button
                                  onClick={() => handleUpdateSections(selectedIds, { fillColor: null })}
                                  className="text-[11px] text-slate-400 hover:text-slate-200 transition-colors bg-white/5 hover:bg-white/10 px-2.5 py-1 rounded border border-white/5"
                                >
                                  Reset
                                </button>
                              ) : (
                                <span className="text-[11px] text-slate-600 font-medium">Theme default</span>
                              )}
                            </div>
                          </div>
                          {firstSelected.fillMode && firstSelected.fillMode.startsWith('gradient') && (
                            <div>
                              <label className="block text-[11px] font-semibold text-slate-400 mb-1">Gradient End Color</label>
                              <div className="flex items-center gap-2">
                                <input
                                  type="color"
                                  value={firstSelected.fillColorEnd || '#10b981'}
                                  onPointerDown={pushUndo}
                                  onChange={(e) => handleUpdateSections(selectedIds, { fillColorEnd: e.target.value }, { recordUndo: false })}
                                  className="w-8 h-8 rounded-lg cursor-pointer border-0 bg-transparent p-0 shrink-0"
                                />
                              </div>
                            </div>
                          )}
                          <div>
                            <label className="flex items-center justify-between text-[11px] font-semibold text-slate-400 mb-1">
                              Scrim Opacity <span>{Math.round((firstSelected.scrimOpacity ?? 0.42) * 100)}%</span>
                            </label>
                            <input
                              type="range" min="0" max="1" step="0.01"
                              value={firstSelected.scrimOpacity ?? 0.42}
                              onPointerDown={pushUndo}
                              onChange={(e) => handleUpdateSections(selectedIds, { scrimOpacity: parseFloat(e.target.value) }, { recordUndo: false })}
                              className="w-full premium-range"
                            />
                          </div>
                          <label className="flex items-center gap-2 cursor-pointer select-none py-1">
                            <input
                              type="checkbox"
                              checked={!!firstSelected.grayscaleTint}
                              onChange={(e) => handleUpdateSections(selectedIds, { grayscaleTint: e.target.checked })}
                              className="rounded bg-white/5 border-white/10 text-violet-500 focus:ring-0 focus:ring-offset-0"
                            />
                            <span className="text-xs text-slate-300">Grayscale Filter (Image)</span>
                          </label>
                        </div>
                      )}

                      {/* Borders & Corners */}
                      {renderAccordionHeader('borders', 'Borders & Corner Radii', <Square size={13} className="text-emerald-400" />)}
                      {openAccordions.borders && (
                        <div className="p-3 bg-white/2.5 rounded-lg border border-white/5 space-y-3 mb-2">
                          <div>
                            <label className="block text-[11px] font-semibold text-slate-400 mb-1">Border Style</label>
                            <select
                              value={firstSelected.borderStyle || 'solid'}
                              onChange={(e) => handleUpdateSections(selectedIds, { borderStyle: e.target.value })}
                              className="w-full premium-select"
                            >
                              <option value="solid">Solid</option>
                              <option value="dashed">Dashed</option>
                              <option value="dotted">Dotted</option>
                              <option value="double">Double Border</option>
                              <option value="stitch">Inset Stitch</option>
                              <option value="none">None</option>
                            </select>
                          </div>
                          <div>
                            <label className="block text-[11px] font-semibold text-slate-400 mb-1">Border Color</label>
                            <div className="flex items-center gap-2">
                              <input
                                type="color"
                                value={firstSelected.borderColor || safeHex(activeTheme.sectionBorder)}
                                onPointerDown={pushUndo}
                                onChange={(e) => handleUpdateSections(selectedIds, { borderColor: e.target.value }, { recordUndo: false })}
                                className="w-8 h-8 rounded cursor-pointer border-0 bg-transparent p-0 shrink-0"
                              />
                              {firstSelected.borderColor ? (
                                <button
                                  onClick={() => handleUpdateSections(selectedIds, { borderColor: null })}
                                  className="text-[11px] text-slate-400 hover:text-slate-200 transition-colors bg-white/5 hover:bg-white/10 px-2 py-1 rounded border border-white/5"
                                >
                                  Reset
                                </button>
                              ) : (
                                <span className="text-[11px] text-slate-600 font-medium">Theme default</span>
                              )}
                            </div>
                          </div>
                          <div>
                            <label className="flex items-center justify-between text-[11px] font-semibold text-slate-400 mb-1">
                              Border Width <span>{firstSelected.borderWidth ?? 2}px</span>
                            </label>
                            <input
                              type="range" min="0" max="8" step="1"
                              value={firstSelected.borderWidth ?? 2}
                              onPointerDown={pushUndo}
                              onChange={(e) => handleUpdateSections(selectedIds, { borderWidth: parseInt(e.target.value) }, { recordUndo: false })}
                              className="w-full premium-range"
                            />
                          </div>
                          <div className="space-y-1.5 py-1">
                            <label className="flex items-center gap-2 cursor-pointer select-none">
                              <input
                                type="checkbox"
                                checked={!!firstSelected.innerBorder}
                                onChange={(e) => handleUpdateSections(selectedIds, { innerBorder: e.target.checked })}
                                className="rounded bg-white/5 border-white/10 text-violet-500 focus:ring-0 focus:ring-offset-0"
                              />
                              <span className="text-xs text-slate-300">Inset Inner Frame</span>
                            </label>
                            <label className="flex items-center gap-2 cursor-pointer select-none">
                              <input
                                type="checkbox"
                                checked={!!firstSelected.offsetFrame}
                                onChange={(e) => handleUpdateSections(selectedIds, { offsetFrame: e.target.checked })}
                                className="rounded bg-white/5 border-white/10 text-violet-500 focus:ring-0 focus:ring-offset-0"
                              />
                              <span className="text-xs text-slate-300">Offset Outer Frame</span>
                            </label>
                            <label className="flex items-center gap-2 cursor-pointer select-none">
                              <input
                                type="checkbox"
                                checked={!!firstSelected.bevelCorners}
                                onChange={(e) => handleUpdateSections(selectedIds, { bevelCorners: e.target.checked })}
                                className="rounded bg-white/5 border-white/10 text-violet-500 focus:ring-0 focus:ring-offset-0"
                              />
                              <span className="text-xs text-slate-300">Flat-Cut Bevel Corners</span>
                            </label>
                          </div>
                          <div>
                            <label className="block text-[11px] font-semibold text-slate-400 mb-1">Active Edges</label>
                            <div className="grid grid-cols-4 gap-1.5">
                              {['top', 'left', 'bottom', 'right'].map((edge) => {
                                const borderEdges = firstSelected.borderEdges || { top: true, left: true, bottom: true, right: true };
                                const active = borderEdges[edge] !== false;
                                return (
                                  <button
                                    key={edge}
                                    onClick={() => {
                                      pushUndo();
                                      selectedIds.forEach(id => {
                                        const sect = sections.find(s => s.id === id);
                                        if (sect) {
                                          const oldEdges = sect.borderEdges || { top: true, left: true, bottom: true, right: true };
                                          handleUpdateSection(id, { borderEdges: { ...oldEdges, [edge]: !active } }, { recordUndo: false });
                                        }
                                      });
                                    }}
                                    className={`py-1 text-[10px] font-semibold uppercase rounded border transition-all ${
                                      active
                                        ? 'bg-violet-600/20 text-violet-300 border-violet-500/40'
                                        : 'bg-white/5 text-slate-500 border-white/5 hover:text-slate-400'
                                    }`}
                                  >
                                    {edge[0]}
                                  </button>
                                );
                              })}
                            </div>
                          </div>
                          <div>
                            <label className="flex items-center justify-between text-[11px] font-semibold text-slate-400 mb-1">
                              Bulk Corner Radius <span>{firstSelected.cornerRadius ?? 12}px</span>
                            </label>
                            <input
                              type="range" min="0" max="48"
                              value={firstSelected.cornerRadius ?? 12}
                              onPointerDown={pushUndo}
                              onChange={(e) => {
                                const val = parseInt(e.target.value);
                                handleUpdateSections(selectedIds, {
                                  cornerRadius: val,
                                  rxLT: val,
                                  rxRT: val,
                                  rxLB: val,
                                  rxRB: val
                                }, { recordUndo: false });
                              }}
                              className="w-full premium-range"
                            />
                          </div>
                        </div>
                      )}

                      {/* Elevation Shadows */}
                      {renderAccordionHeader('shadows', 'Elevation Glows & Shadows', <Layers size={13} className="text-amber-400" />)}
                      {openAccordions.shadows && (
                        <div className="p-3 bg-white/2.5 rounded-lg border border-white/5 space-y-3 mb-2">
                          <div>
                            <label className="block text-[11px] font-semibold text-slate-400 mb-1">Elevation Shadow / Glow</label>
                            <select
                              value={firstSelected.shadowMode || 'none'}
                              onChange={(e) => handleUpdateSections(selectedIds, { shadowMode: e.target.value })}
                              className="w-full premium-select"
                            >
                              <option value="none">No Shadow</option>
                              <option value="soft">Soft Drop-Shadow</option>
                              <option value="hard">Hard Comic Shadow</option>
                              <option value="glow">Neon Glow</option>
                              <option value="aura">Ambient Aura</option>
                            </select>
                          </div>
                          <div>
                            <label className="block text-[11px] font-semibold text-slate-400 mb-1">Glow / Shadow Color</label>
                            <div className="flex items-center gap-2">
                              <input
                                type="color"
                                value={firstSelected.shadowColor || firstSelected.color || '#8b5cf6'}
                                onPointerDown={pushUndo}
                                onChange={(e) => handleUpdateSections(selectedIds, { shadowColor: e.target.value }, { recordUndo: false })}
                                className="w-8 h-8 rounded cursor-pointer border-0 bg-transparent p-0 shrink-0"
                              />
                            </div>
                          </div>
                          <div>
                            <label className="flex items-center justify-between text-[11px] font-semibold text-slate-400 mb-1">
                              Shadow Depth <span>{firstSelected.shadowDepth ?? 8}px</span>
                            </label>
                            <input
                              type="range" min="0" max="20" step="1"
                              value={firstSelected.shadowDepth ?? 8}
                              onPointerDown={pushUndo}
                              onChange={(e) => handleUpdateSections(selectedIds, { shadowDepth: parseInt(e.target.value) }, { recordUndo: false })}
                              className="w-full premium-range"
                            />
                          </div>
                        </div>
                      )}

                      {/* Accent Pill Settings */}
                      {renderAccordionHeader('accent', 'Accent Pill Bars', <Bookmark size={13} className="text-pink-400" />)}
                      {openAccordions.accent && (
                        <div className="p-3 bg-white/2.5 rounded-lg border border-white/5 space-y-3 mb-2">
                          <div>
                            <label className="block text-[11px] font-semibold text-slate-400 mb-1">Accent Placement</label>
                            <select
                              value={firstSelected.accentPosition || (firstSelected.color ? 'top' : 'none')}
                              onChange={(e) => handleUpdateSections(selectedIds, { accentPosition: e.target.value })}
                              className="w-full premium-select"
                            >
                              <option value="none">No Accent Bar</option>
                              <option value="top">Top Edge</option>
                              <option value="bottom">Bottom Edge</option>
                              <option value="left">Left Edge</option>
                              <option value="right">Right Edge</option>
                            </select>
                          </div>
                          <div>
                            <label className="block text-[11px] font-semibold text-slate-400 mb-2">Accent Color</label>
                            <div className="flex flex-wrap gap-2 mb-2">
                              {Object.entries(NOTION_COLORS).map(([name, color]) => (
                                <button
                                  key={name}
                                  onClick={() => handleUpdateSections(selectedIds, { color })}
                                  className={`w-6 h-6 rounded-full border-2 transition-transform hover:scale-110 ${firstSelected.color === color ? 'border-white' : 'border-transparent'}`}
                                  style={{ backgroundColor: color }}
                                  title={name}
                                />
                              ))}
                              <button
                                onClick={() => handleUpdateSections(selectedIds, { color: null })}
                                className={`w-6 h-6 rounded-full border-2 transition-transform hover:scale-110 ${!firstSelected.color ? 'border-white' : 'border-transparent'}`}
                                style={{
                                  backgroundColor: '#333',
                                  backgroundImage: 'linear-gradient(45deg,#444 25%,transparent 25%,transparent 75%,#444 75%,#444),linear-gradient(45deg,#444 25%,transparent 25%,transparent 75%,#444 75%,#444)',
                                  backgroundSize: '8px 8px',
                                  backgroundPosition: '0 0,4px 4px',
                                }}
                                title="None"
                              />
                            </div>
                            <div className="flex items-center gap-2">
                              <input
                                type="color"
                                value={firstSelected.color || '#8b5cf6'}
                                onPointerDown={pushUndo}
                                onChange={(e) => handleUpdateSections(selectedIds, { color: e.target.value }, { recordUndo: false })}
                                className="w-8 h-8 rounded cursor-pointer border-0 bg-transparent p-0 shrink-0"
                              />
                            </div>
                          </div>
                          <div>
                            <label className="flex items-center justify-between text-[11px] font-semibold text-slate-400 mb-1">
                              Accent Thickness <span>{firstSelected.accentHeight ?? 4}px</span>
                            </label>
                            <input
                              type="range" min="1" max="16" step="1"
                              value={firstSelected.accentHeight ?? 4}
                              onPointerDown={pushUndo}
                              onChange={(e) => handleUpdateSections(selectedIds, { accentHeight: parseInt(e.target.value) }, { recordUndo: false })}
                              className="w-full premium-range"
                            />
                          </div>
                          <div className="grid grid-cols-2 gap-2 py-1">
                            <div>
                              <label className="block text-[10px] text-slate-500 mb-1">Caps Shape</label>
                              <select
                                value={firstSelected.accentCaps || 'flat'}
                                onChange={(e) => handleUpdateSections(selectedIds, { accentCaps: e.target.value })}
                                className="w-full premium-select text-[11px] py-1"
                              >
                                <option value="flat">Square/Flat</option>
                                <option value="round">Rounded Caps</option>
                              </select>
                            </div>
                            <div>
                              <label className="block text-[10px] text-slate-500 mb-1">Accent Style</label>
                              <select
                                value={firstSelected.accentMode || 'solid'}
                                onChange={(e) => handleUpdateSections(selectedIds, { accentMode: e.target.value })}
                                className="w-full premium-select text-[11px] py-1"
                              >
                                <option value="solid">Solid Block</option>
                                <option value="segmented">Segmented</option>
                              </select>
                            </div>
                          </div>
                        </div>
                      )}

                      {/* Icons & Badges */}
                      {renderAccordionHeader('icon', 'Icons & Badges', <Smile size={13} className="text-teal-400" />)}
                      {openAccordions.icon && (
                        <div className="p-3 bg-white/2.5 rounded-lg border border-white/5 space-y-3 mb-2">
                          <div>
                            <label className="block text-[11px] font-semibold text-slate-400 mb-1">Icon Position</label>
                            <select
                              value={firstSelected.iconAlignment || 'left'}
                              onChange={(e) => handleUpdateSections(selectedIds, { iconAlignment: e.target.value })}
                              className="w-full premium-select"
                            >
                              <option value="left">Left of Title</option>
                              <option value="right">Right of Card</option>
                              <option value="center">Centered in Card</option>
                            </select>
                          </div>
                          <div>
                            <label className="block text-[11px] font-semibold text-slate-400 mb-1">Icon Color</label>
                            <div className="flex items-center gap-2">
                              <input
                                type="color"
                                value={firstSelected.iconColor || firstSelected.color || '#ffffff'}
                                onPointerDown={pushUndo}
                                onChange={(e) => handleUpdateSections(selectedIds, { iconColor: e.target.value }, { recordUndo: false })}
                                className="w-8 h-8 rounded cursor-pointer border-0 bg-transparent p-0 shrink-0"
                              />
                              {firstSelected.iconColor ? (
                                <button
                                  onClick={() => handleUpdateSections(selectedIds, { iconColor: null })}
                                  className="text-[11px] text-slate-400 hover:text-slate-200 transition-colors bg-white/5 hover:bg-white/10 px-2 py-1 rounded border border-white/5"
                                >
                                  Reset
                                </button>
                              ) : (
                                <span className="text-[11px] text-slate-600 font-medium">Automatic</span>
                              )}
                            </div>
                          </div>
                          <div>
                            <label className="flex items-center justify-between text-[11px] font-semibold text-slate-400 mb-1">
                              Icon Size <span>{firstSelected.iconSize ?? 22}px</span>
                            </label>
                            <input
                              type="range" min="12" max="48" step="1"
                              value={firstSelected.iconSize ?? 22}
                              onPointerDown={pushUndo}
                              onChange={(e) => handleUpdateSections(selectedIds, { iconSize: parseInt(e.target.value) }, { recordUndo: false })}
                              className="w-full premium-range"
                            />
                          </div>
                          <div>
                            <label className="flex items-center justify-between text-[11px] font-semibold text-slate-400 mb-1">
                              Icon Stroke <span>{firstSelected.iconStrokeWidth ?? 2}px</span>
                            </label>
                            <input
                              type="range" min="1" max="3" step="0.5"
                              value={firstSelected.iconStrokeWidth ?? 2}
                              onPointerDown={pushUndo}
                              onChange={(e) => handleUpdateSections(selectedIds, { iconStrokeWidth: parseFloat(e.target.value) }, { recordUndo: false })}
                              className="w-full premium-range"
                            />
                          </div>
                          <div className="grid grid-cols-2 gap-2">
                            <div>
                              <label className="block text-[10px] text-slate-500 mb-1">Badge Enclosure</label>
                              <select
                                value={firstSelected.iconBg || 'none'}
                                onChange={(e) => handleUpdateSections(selectedIds, { iconBg: e.target.value })}
                                className="w-full premium-select text-[11px] py-1"
                              >
                                <option value="none">No Badge</option>
                                <option value="circle">Circle</option>
                                <option value="squircle">Squircle</option>
                              </select>
                            </div>
                            <div>
                              <label className="flex items-center justify-between text-[10px] text-slate-500 mb-1">
                                Opacity <span>{Math.round((firstSelected.iconBgOpacity ?? 0.15) * 100)}%</span>
                              </label>
                              <input
                                type="range" min="0.05" max="0.80" step="0.05"
                                value={firstSelected.iconBgOpacity ?? 0.15}
                                onPointerDown={pushUndo}
                                onChange={(e) => handleUpdateSections(selectedIds, { iconBgOpacity: parseFloat(e.target.value) }, { recordUndo: false })}
                                className="w-full premium-range mt-1"
                              />
                            </div>
                          </div>
                        </div>
                      )}

                      {/* Technical Annotations */}
                      {renderAccordionHeader('decorations', 'Technical Decor Stamps', <Info size={13} className="text-slate-400" />)}
                      {openAccordions.decorations && (
                        <div className="p-3 bg-white/2.5 rounded-lg border border-white/5 space-y-2 mb-2">
                          <label className="flex items-center gap-2 cursor-pointer select-none">
                            <input
                              type="checkbox"
                              checked={!!firstSelected.showCornerTicks}
                              onChange={(e) => handleUpdateSections(selectedIds, { showCornerTicks: e.target.checked })}
                              className="rounded bg-white/5 border-white/10 text-violet-500 focus:ring-0 focus:ring-offset-0"
                            />
                            <span className="text-xs text-slate-300">Corner brackets</span>
                          </label>
                          <label className="flex items-center gap-2 cursor-pointer select-none">
                            <input
                              type="checkbox"
                              checked={!!firstSelected.showCrosshairs}
                              onChange={(e) => handleUpdateSections(selectedIds, { showCrosshairs: e.target.checked })}
                              className="rounded bg-white/5 border-white/10 text-violet-500 focus:ring-0 focus:ring-offset-0"
                            />
                            <span className="text-xs text-slate-300">Center crosshairs</span>
                          </label>
                          <label className="flex items-center gap-2 cursor-pointer select-none">
                            <input
                              type="checkbox"
                              checked={!!firstSelected.showCoordinates}
                              onChange={(e) => handleUpdateSections(selectedIds, { showCoordinates: e.target.checked })}
                              className="rounded bg-white/5 border-white/10 text-violet-500 focus:ring-0 focus:ring-offset-0"
                            />
                            <span className="text-xs text-slate-300">Coordinates (C,R)</span>
                          </label>
                          <label className="flex items-center gap-2 cursor-pointer select-none">
                            <input
                              type="checkbox"
                              checked={!!firstSelected.showSize}
                              onChange={(e) => handleUpdateSections(selectedIds, { showSize: e.target.checked })}
                              className="rounded bg-white/5 border-white/10 text-violet-500 focus:ring-0 focus:ring-offset-0"
                            />
                            <span className="text-xs text-slate-300">Card dimensions (W&times;H)</span>
                          </label>
                        </div>
                      )}

                    </div>
                  );
                })()}

                {/* Actions */}
                <div className="flex gap-2 pt-2 border-t border-white/5">
                  <button
                    onClick={() => handleDuplicateSections(selectedIds)}
                    className="flex-1 flex items-center justify-center gap-2 py-2 bg-white/5 hover:bg-white/10 border border-white/10 rounded-lg text-xs font-bold transition-all text-slate-200"
                  >
                    <Copy size={14} /> Duplicate
                  </button>
                  <button
                    onClick={() => showConfirm({ title: 'Delete Sections', message: `Delete the ${selectedIds.length} selected sections?`, confirmLabel: 'Delete', isDestructive: true, onConfirm: () => { handleDeleteSections(selectedIds); setConfirmState(null); } })}
                    className="flex-1 flex items-center justify-center gap-2 py-2 bg-red-500/10 hover:bg-red-500/20 border border-red-500/20 text-red-400 rounded-lg text-xs font-bold transition-all"
                  >
                    <Trash2 size={14} /> Delete
                  </button>
                </div>
              </div>
            </div>
          ) : selectedSection ? (
            <div className="p-4 border-b border-white/5">
              <div className="flex items-center justify-between mb-3">
                <h3 className="text-xs font-bold text-violet-400 uppercase tracking-wider flex items-center gap-2">
                  <Settings size={12} /> Section Properties
                </h3>
                <div className="flex items-center gap-1">
                  {/* lock toggle */}
                  <button onClick={() => handleToggleLock(selectedId)}
                    title={selectedSection.locked ? 'Unlock section' : 'Lock section'}
                    className={`p-1.5 rounded-md border transition-all ${selectedSection.locked ? 'text-amber-400 border-amber-500/30 bg-amber-500/10' : 'text-slate-500 border-white/5 hover:text-amber-400 hover:bg-white/5'}`}>
                    {selectedSection.locked ? <Lock size={11} /> : <Unlock size={11} />}
                  </button>
                  <button onClick={() => handleDuplicateSection(selectedId)} title="Duplicate (Ctrl+D)"
                    className="flex items-center gap-1 px-2 py-1 text-xs text-slate-400 hover:text-violet-300 hover:bg-white/5 border border-white/5 rounded-md transition-all">
                    <Copy size={11} /> Duplicate
                  </button>
                </div>
              </div>

              {/* pixel coordinates read-out */}
              {(() => {
                const gm = computeGridMath(config);
                const { x, y, w, h } = computeSectionRect(selectedSection, config, gm);
                return (
                  <div className="grid grid-cols-4 gap-1 mb-3 font-mono text-[10px]">
                    {[['X', Math.round(x)], ['Y', Math.round(y)], ['W', Math.round(w)], ['H', Math.round(h)]].map(([lbl, val]) => (
                      <div key={lbl} className="bg-white/5 border border-white/5 rounded px-1.5 py-1 text-center">
                        <div className="text-slate-600">{lbl}</div>
                        <div className="text-slate-300 font-semibold">{val}</div>
                      </div>
                    ))}
                  </div>
                );
              })()}

              {/* center actions */}
              <div className="flex gap-1.5 mb-3">
                <button onClick={handleCenterH}
                  className="flex-1 py-1 text-[10px] font-medium text-slate-400 hover:text-white bg-white/5 hover:bg-white/10 border border-white/5 rounded-md transition-all">
                  Center H
                </button>
                <button onClick={handleCenterV}
                  className="flex-1 py-1 text-[10px] font-medium text-slate-400 hover:text-white bg-white/5 hover:bg-white/10 border border-white/5 rounded-md transition-all">
                  Center V
                </button>
              </div>

              <div className="space-y-4">
                {/* Position & size */}
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs text-slate-500 mb-1">Start Col (X)</label>
                    <input
                      type="number" min="0" max={config.cols - 1} step={snapStep}
                      value={selectedSection.col}
                      onFocus={pushUndo}
                      onChange={(e) => handleUpdateSection(selectedId, { col: parseFloat(e.target.value) || 0 }, { recordUndo: false })}
                      className="w-full text-slate-200"
                    />
                  </div>
                  <div>
                    <label className="block text-xs text-slate-500 mb-1">Start Row (Y)</label>
                    <input
                      type="number" min="0" max={config.rows - 1} step={snapStep}
                      value={selectedSection.row}
                      onFocus={pushUndo}
                      onChange={(e) => handleUpdateSection(selectedId, { row: parseFloat(e.target.value) || 0 }, { recordUndo: false })}
                      className="w-full text-slate-200"
                    />
                  </div>
                  <div>
                    <label className="block text-xs text-slate-500 mb-1">Width (Cols)</label>
                    <input
                      type="number" min="0.05" max={config.cols} step={snapStep}
                      value={selectedSection.colSpan}
                      onFocus={pushUndo}
                      onChange={(e) => handleUpdateSection(selectedId, { colSpan: parseFloat(e.target.value) || 0.05 }, { recordUndo: false })}
                      className="w-full text-slate-200"
                    />
                  </div>
                  <div>
                    <label className="block text-xs text-slate-500 mb-1">Height (Rows)</label>
                    <input
                      type="number" min="0.05" max={config.rows} step={snapStep}
                      value={selectedSection.rowSpan}
                      onFocus={pushUndo}
                      onChange={(e) => handleUpdateSection(selectedId, { rowSpan: parseFloat(e.target.value) || 0.05 }, { recordUndo: false })}
                      className="w-full text-slate-200"
                    />
                  </div>
                </div>

                {/* Collapsible Accordions */}
                <div className="space-y-2 mt-4">

                  {/* Typography */}
                  {renderAccordionHeader('typography', 'Text & Typography', <Type size={13} className="text-violet-400" />)}
                  {openAccordions.typography && (
                    <div className="p-3 bg-white/2.5 rounded-lg border border-white/5 space-y-3 mb-2">
                      <div>
                        <label className="block text-[11px] font-semibold text-slate-400 mb-1">Title Text</label>
                        <input
                          type="text"
                          value={selectedSection.title || ''}
                          onFocus={pushUndo}
                          onChange={(e) => handleUpdateSection(selectedId, { title: e.target.value }, { recordUndo: false })}
                          className="w-full text-slate-200"
                        />
                      </div>
                      <div>
                        <label className="block text-[11px] font-semibold text-slate-400 mb-1">Subtitle / Description</label>
                        <input
                          type="text"
                          placeholder="Optional description line"
                          value={selectedSection.subtitle || ''}
                          onFocus={pushUndo}
                          onChange={(e) => handleUpdateSection(selectedId, { subtitle: e.target.value }, { recordUndo: false })}
                          className="w-full text-slate-200"
                        />
                      </div>
                      <div>
                        <label className="block text-[11px] font-semibold text-slate-400 mb-1">Font Family</label>
                        <select
                          value={selectedSection.fontFamily || 'outfit'}
                          onChange={(e) => handleUpdateSection(selectedId, { fontFamily: e.target.value })}
                          className="w-full premium-select"
                        >
                          <option value="outfit">Outfit (Modern)</option>
                          <option value="monospace">JetBrains Mono (Console)</option>
                          <option value="serif">Playfair Display (Serif)</option>
                        </select>
                      </div>
                      <div>
                        <label className="block text-[11px] font-semibold text-slate-400 mb-1">Title Alignment</label>
                        <select
                          value={selectedSection.titleAlignment || 'left'}
                          onChange={(e) => handleUpdateSection(selectedId, { titleAlignment: e.target.value })}
                          className="w-full premium-select"
                        >
                          <option value="left">Left Align</option>
                          <option value="center">Center Align</option>
                          <option value="right">Right Align</option>
                        </select>
                      </div>
                      <div>
                        <label className="flex items-center justify-between text-[11px] font-semibold text-slate-400 mb-1">
                          Title Size <span>{selectedSection.titleSize ?? 14}px</span>
                        </label>
                        <input
                          type="range" min="10" max="24" step="1"
                          value={selectedSection.titleSize ?? 14}
                          onPointerDown={pushUndo}
                          onChange={(e) => handleUpdateSection(selectedId, { titleSize: parseInt(e.target.value) }, { recordUndo: false })}
                          className="w-full premium-range"
                        />
                      </div>
                      <div>
                        <label className="block text-[11px] font-semibold text-slate-400 mb-1">Title Weight</label>
                        <select
                          value={selectedSection.titleWeight || '600'}
                          onChange={(e) => handleUpdateSection(selectedId, { titleWeight: e.target.value })}
                          className="w-full premium-select"
                        >
                          <option value="400">Normal (400)</option>
                          <option value="600">Semibold (600)</option>
                          <option value="700">Bold (700)</option>
                          <option value="900">Black (900)</option>
                        </select>
                      </div>
                      <div>
                        <label className="block text-[11px] font-semibold text-slate-400 mb-1">Title Casing</label>
                        <select
                          value={selectedSection.titleCase || 'uppercase'}
                          onChange={(e) => handleUpdateSection(selectedId, { titleCase: e.target.value })}
                          className="w-full premium-select"
                        >
                          <option value="normal">Normal Case</option>
                          <option value="uppercase">UPPERCASE</option>
                          <option value="lowercase">lowercase</option>
                          <option value="capitalize">Capitalize</option>
                        </select>
                      </div>
                      <div>
                        <label className="flex items-center justify-between text-[11px] font-semibold text-slate-400 mb-1">
                          Title Opacity <span>{Math.round((selectedSection.titleOpacity ?? 0.9) * 100)}%</span>
                        </label>
                        <input
                          type="range" min="0.1" max="1.0" step="0.05"
                          value={selectedSection.titleOpacity ?? 0.9}
                          onPointerDown={pushUndo}
                          onChange={(e) => handleUpdateSection(selectedId, { titleOpacity: parseFloat(e.target.value) }, { recordUndo: false })}
                          className="w-full premium-range"
                        />
                      </div>
                      <div>
                        <label className="flex items-center justify-between text-[11px] font-semibold text-slate-400 mb-1">
                          Subtitle Opacity <span>{Math.round((selectedSection.subtitleOpacity ?? 0.6) * 100)}%</span>
                        </label>
                        <input
                          type="range" min="0.1" max="1.0" step="0.05"
                          value={selectedSection.subtitleOpacity ?? 0.6}
                          onPointerDown={pushUndo}
                          onChange={(e) => handleUpdateSection(selectedId, { subtitleOpacity: parseFloat(e.target.value) }, { recordUndo: false })}
                          className="w-full premium-range"
                        />
                      </div>
                      <label className="flex items-center gap-2 cursor-pointer select-none py-1">
                        <input
                          type="checkbox"
                          checked={!!selectedSection.blinkingCursor}
                          onChange={(e) => handleUpdateSection(selectedId, { blinkingCursor: e.target.checked })}
                          className="rounded bg-white/5 border-white/10 text-violet-500 focus:ring-0 focus:ring-offset-0"
                        />
                        <span className="text-xs text-slate-300">Show Terminal Cursor (_)</span>
                      </label>
                    </div>
                  )}

                  {/* Background & Fills */}
                  {renderAccordionHeader('background', 'Background & Fills', <Paintbrush size={13} className="text-blue-400" />)}
                  {openAccordions.background && (
                    <div className="p-3 bg-white/2.5 rounded-lg border border-white/5 space-y-3 mb-2">
                      <div>
                        <label className="block text-[11px] font-semibold text-slate-400 mb-1">Fill Mode</label>
                        <select
                          value={selectedSection.fillMode || 'solid'}
                          onChange={(e) => handleUpdateSection(selectedId, { fillMode: e.target.value })}
                          className="w-full premium-select"
                        >
                          <option value="solid">Solid Color</option>
                          <option value="gradient-v">Vertical Gradient</option>
                          <option value="gradient-h">Horizontal Gradient</option>
                          <option value="gradient-d">Diagonal Gradient</option>
                          <option value="gradient-r">Radial Gradient</option>
                          <option value="glass">Frosted Glass</option>
                          <option value="hatch-diag">Diagonal Hatching</option>
                          <option value="hatch-vert">Vertical Hatching</option>
                          <option value="dots">Dot Matrix</option>
                          <option value="honeycomb">Honeycomb Grid</option>
                          <option value="perforated">Perforated Plate</option>
                          <option value="waves">Wave Pattern</option>
                        </select>
                      </div>
                      <div>
                        <label className="block text-[11px] font-semibold text-slate-400 mb-1">Fill Color (Start)</label>
                        <div className="flex items-center gap-2">
                          <input
                            type="color"
                            value={selectedSection.fillColor ?? safeHex(activeTheme.sectionBg)}
                            onPointerDown={pushUndo}
                            onChange={(e) => handleUpdateSection(selectedId, { fillColor: e.target.value }, { recordUndo: false })}
                            className="w-8 h-8 rounded-lg cursor-pointer border-0 bg-transparent p-0 shrink-0"
                          />
                          {selectedSection.fillColor ? (
                            <button
                              onClick={() => handleUpdateSection(selectedId, { fillColor: null })}
                              className="text-[11px] text-slate-400 hover:text-slate-200 transition-colors bg-white/5 hover:bg-white/10 px-2.5 py-1 rounded border border-white/5"
                            >
                              Reset
                            </button>
                          ) : (
                            <span className="text-[11px] text-slate-600 font-medium">Theme default</span>
                          )}
                        </div>
                      </div>
                      {selectedSection.fillMode && selectedSection.fillMode.startsWith('gradient') && (
                        <div>
                          <label className="block text-[11px] font-semibold text-slate-400 mb-1">Gradient End Color</label>
                          <div className="flex items-center gap-2">
                            <input
                              type="color"
                              value={selectedSection.fillColorEnd || '#10b981'}
                              onPointerDown={pushUndo}
                              onChange={(e) => handleUpdateSection(selectedId, { fillColorEnd: e.target.value }, { recordUndo: false })}
                              className="w-8 h-8 rounded-lg cursor-pointer border-0 bg-transparent p-0 shrink-0"
                            />
                          </div>
                        </div>
                      )}
                      <div>
                        <label className="flex items-center justify-between text-[11px] font-semibold text-slate-400 mb-1">
                          Scrim Opacity <span>{Math.round((selectedSection.scrimOpacity ?? 0.42) * 100)}%</span>
                        </label>
                        <input
                          type="range" min="0" max="1" step="0.01"
                          value={selectedSection.scrimOpacity ?? 0.42}
                          onPointerDown={pushUndo}
                          onChange={(e) => handleUpdateSection(selectedId, { scrimOpacity: parseFloat(e.target.value) }, { recordUndo: false })}
                          className="w-full premium-range"
                        />
                      </div>
                      <div>
                        <label className="block text-[11px] font-semibold text-slate-400 mb-1">Background Image</label>
                        {selectedSection.image ? (
                          <div className="space-y-2">
                            <div className="relative w-full h-16 rounded-lg overflow-hidden border border-white/10">
                              <img src={selectedSection.image.dataUrl} alt="" className="w-full h-full object-cover" />
                              <button
                                onClick={() => handleUpdateSection(selectedId, { image: null })}
                                className="absolute top-1 right-1 w-5 h-5 bg-black/60 hover:bg-black/80 rounded-md flex items-center justify-center text-white"
                              >
                                <X size={10} />
                              </button>
                            </div>
                            <select
                              value={selectedSection.image.fit}
                              onChange={(e) => handleUpdateSection(selectedId, { image: { ...selectedSection.image, fit: e.target.value } }, { recordUndo: false })}
                              className="w-full premium-select"
                            >
                              <option value="cover">Cover (crop to fill)</option>
                              <option value="contain">Contain (letterbox)</option>
                              <option value="fill">Fill (stretch)</option>
                            </select>
                            <label className="flex items-center gap-2 cursor-pointer select-none py-1">
                              <input
                                type="checkbox"
                                checked={!!selectedSection.grayscaleTint}
                                onChange={(e) => handleUpdateSection(selectedId, { grayscaleTint: e.target.checked })}
                                className="rounded bg-white/5 border-white/10 text-violet-500 focus:ring-0 focus:ring-offset-0"
                              />
                              <span className="text-xs text-slate-300">Grayscale Filter</span>
                            </label>
                          </div>
                        ) : (
                          <label className="flex items-center justify-center gap-2 w-full py-2 bg-white/5 hover:bg-white/10 border border-dashed border-white/15 rounded-lg cursor-pointer text-xs text-slate-400 transition-all">
                            <Plus size={12} /> Upload Image
                            <input type="file" accept="image/*" className="hidden" onChange={handleSectionImageUpload} />
                          </label>
                        )}
                      </div>
                    </div>
                  )}

                  {/* Borders & Corners */}
                  {renderAccordionHeader('borders', 'Borders & Corner Radii', <Square size={13} className="text-emerald-400" />)}
                  {openAccordions.borders && (
                    <div className="p-3 bg-white/2.5 rounded-lg border border-white/5 space-y-3 mb-2">
                      <div>
                        <label className="block text-[11px] font-semibold text-slate-400 mb-1">Border Style</label>
                        <select
                          value={selectedSection.borderStyle || 'solid'}
                          onChange={(e) => handleUpdateSection(selectedId, { borderStyle: e.target.value })}
                          className="w-full premium-select"
                        >
                          <option value="solid">Solid</option>
                          <option value="dashed">Dashed</option>
                          <option value="dotted">Dotted</option>
                          <option value="double">Double Border</option>
                          <option value="stitch">Inset Stitch</option>
                          <option value="none">None</option>
                        </select>
                      </div>
                      <div>
                        <label className="block text-[11px] font-semibold text-slate-400 mb-1">Border Color</label>
                        <div className="flex items-center gap-2">
                          <input
                            type="color"
                            value={selectedSection.borderColor || safeHex(activeTheme.sectionBorder)}
                            onPointerDown={pushUndo}
                            onChange={(e) => handleUpdateSection(selectedId, { borderColor: e.target.value }, { recordUndo: false })}
                            className="w-8 h-8 rounded cursor-pointer border-0 bg-transparent p-0 shrink-0"
                          />
                          {selectedSection.borderColor ? (
                            <button
                              onClick={() => handleUpdateSection(selectedId, { borderColor: null })}
                              className="text-[11px] text-slate-400 hover:text-slate-200 transition-colors bg-white/5 hover:bg-white/10 px-2.5 py-1 rounded border border-white/5"
                            >
                              Reset
                            </button>
                          ) : (
                            <span className="text-[11px] text-slate-600 font-medium">Theme default</span>
                          )}
                        </div>
                      </div>
                      <div>
                        <label className="flex items-center justify-between text-[11px] font-semibold text-slate-400 mb-1">
                          Border Width <span>{selectedSection.borderWidth ?? 2}px</span>
                        </label>
                        <input
                          type="range" min="0" max="8" step="1"
                          value={selectedSection.borderWidth ?? 2}
                          onPointerDown={pushUndo}
                          onChange={(e) => handleUpdateSection(selectedId, { borderWidth: parseInt(e.target.value) }, { recordUndo: false })}
                          className="w-full premium-range"
                        />
                      </div>
                      <div className="space-y-1.5 py-1">
                        <label className="flex items-center gap-2 cursor-pointer select-none">
                          <input
                            type="checkbox"
                            checked={!!selectedSection.innerBorder}
                            onChange={(e) => handleUpdateSection(selectedId, { innerBorder: e.target.checked })}
                            className="rounded bg-white/5 border-white/10 text-violet-500 focus:ring-0 focus:ring-offset-0"
                          />
                          <span className="text-xs text-slate-300">Inset Inner Frame</span>
                        </label>
                        <label className="flex items-center gap-2 cursor-pointer select-none">
                          <input
                            type="checkbox"
                            checked={!!selectedSection.offsetFrame}
                            onChange={(e) => handleUpdateSection(selectedId, { offsetFrame: e.target.checked })}
                            className="rounded bg-white/5 border-white/10 text-violet-500 focus:ring-0 focus:ring-offset-0"
                          />
                          <span className="text-xs text-slate-300">Offset Outer Frame</span>
                        </label>
                        <label className="flex items-center gap-2 cursor-pointer select-none">
                          <input
                            type="checkbox"
                            checked={!!selectedSection.bevelCorners}
                            onChange={(e) => handleUpdateSection(selectedId, { bevelCorners: e.target.checked })}
                            className="rounded bg-white/5 border-white/10 text-violet-500 focus:ring-0 focus:ring-offset-0"
                          />
                          <span className="text-xs text-slate-300">Flat-Cut Bevel Corners</span>
                        </label>
                      </div>
                      <div>
                        <label className="block text-[11px] font-semibold text-slate-400 mb-1">Active Edges</label>
                        <div className="grid grid-cols-4 gap-1.5">
                          {['top', 'left', 'bottom', 'right'].map((edge) => {
                            const borderEdges = selectedSection.borderEdges || { top: true, left: true, bottom: true, right: true };
                            const active = borderEdges[edge] !== false;
                            return (
                              <button
                                key={edge}
                                onClick={() => {
                                  const updatedEdges = { ...borderEdges, [edge]: !active };
                                  handleUpdateSection(selectedId, { borderEdges: updatedEdges });
                                }}
                                className={`py-1 text-[10px] font-semibold uppercase rounded border transition-all ${
                                  active
                                    ? 'bg-violet-600/20 text-violet-300 border-violet-500/40'
                                    : 'bg-white/5 text-slate-500 border-white/5 hover:text-slate-400'
                                }`}
                              >
                                {edge[0]}
                              </button>
                            );
                          })}
                        </div>
                      </div>
                      <div>
                        <div className="flex items-center justify-between mb-1">
                          <label className="text-[11px] font-semibold text-slate-400">Corner Radii</label>
                          <button
                            onClick={() => {
                              const currentLink = !cornerRadiiLinked;
                              setCornerRadiiLinked(currentLink);
                              if (currentLink) {
                                const baseVal = selectedSection.rxLT ?? selectedSection.cornerRadius ?? 12;
                                handleUpdateSection(selectedId, {
                                  cornerRadius: baseVal,
                                  rxLT: baseVal,
                                  rxRT: baseVal,
                                  rxLB: baseVal,
                                  rxRB: baseVal
                                });
                              }
                            }}
                            className={`text-[10px] px-1.5 py-0.5 rounded border transition-colors ${
                              cornerRadiiLinked
                                ? 'bg-violet-600/20 text-violet-300 border-violet-500/40'
                                : 'bg-white/5 text-slate-500 border-white/5'
                            }`}
                          >
                            {cornerRadiiLinked ? 'Linked' : 'Independent'}
                          </button>
                        </div>

                        {cornerRadiiLinked ? (
                          <div>
                            <label className="flex items-center justify-between text-[10px] text-slate-500">
                              Radius <span>{selectedSection.cornerRadius ?? 12}px</span>
                            </label>
                            <input
                              type="range" min="0" max="48"
                              value={selectedSection.cornerRadius ?? 12}
                              onPointerDown={pushUndo}
                              onChange={(e) => {
                                const val = parseInt(e.target.value);
                                handleUpdateSection(selectedId, {
                                  cornerRadius: val,
                                  rxLT: val,
                                  rxRT: val,
                                  rxLB: val,
                                  rxRB: val
                                }, { recordUndo: false });
                              }}
                              className="w-full premium-range"
                            />
                          </div>
                        ) : (
                          <div className="grid grid-cols-2 gap-2 mt-1">
                            {[
                              { key: 'rxLT', label: 'Top Left' },
                              { key: 'rxRT', label: 'Top Right' },
                              { key: 'rxLB', label: 'Bottom Left' },
                              { key: 'rxRB', label: 'Bottom Right' }
                            ].map(({ key, label }) => (
                              <div key={key}>
                                <label className="flex items-center justify-between text-[9px] text-slate-500">
                                  {label} <span>{selectedSection[key] ?? selectedSection.cornerRadius ?? 12}px</span>
                                </label>
                                <input
                                  type="range" min="0" max="48"
                                  value={selectedSection[key] ?? selectedSection.cornerRadius ?? 12}
                                  onPointerDown={pushUndo}
                                  onChange={(e) => {
                                    const val = parseInt(e.target.value);
                                    handleUpdateSection(selectedId, { [key]: val }, { recordUndo: false });
                                  }}
                                  className="w-full premium-range"
                                />
                              </div>
                            ))}
                          </div>
                        )}
                      </div>
                    </div>
                  )}

                  {/* Elevation Shadows */}
                  {renderAccordionHeader('shadows', 'Elevation Glows & Shadows', <Layers size={13} className="text-amber-400" />)}
                  {openAccordions.shadows && (
                    <div className="p-3 bg-white/2.5 rounded-lg border border-white/5 space-y-3 mb-2">
                      <div>
                        <label className="block text-[11px] font-semibold text-slate-400 mb-1">Elevation Shadow / Glow</label>
                        <select
                          value={selectedSection.shadowMode || 'none'}
                          onChange={(e) => handleUpdateSection(selectedId, { shadowMode: e.target.value })}
                          className="w-full premium-select"
                        >
                          <option value="none">No Shadow</option>
                          <option value="soft">Soft Drop-Shadow</option>
                          <option value="hard">Hard Comic Shadow</option>
                          <option value="glow">Neon Glow</option>
                          <option value="aura">Ambient Aura</option>
                        </select>
                      </div>
                      <div>
                        <label className="block text-[11px] font-semibold text-slate-400 mb-1">Glow / Shadow Color</label>
                        <div className="flex items-center gap-2">
                          <input
                            type="color"
                            value={selectedSection.shadowColor || selectedSection.color || '#8b5cf6'}
                            onPointerDown={pushUndo}
                            onChange={(e) => handleUpdateSection(selectedId, { shadowColor: e.target.value }, { recordUndo: false })}
                            className="w-8 h-8 rounded cursor-pointer border-0 bg-transparent p-0 shrink-0"
                          />
                        </div>
                      </div>
                      <div>
                        <label className="flex items-center justify-between text-[11px] font-semibold text-slate-400 mb-1">
                          Shadow Depth <span>{selectedSection.shadowDepth ?? 8}px</span>
                        </label>
                        <input
                          type="range" min="0" max="20" step="1"
                          value={selectedSection.shadowDepth ?? 8}
                          onPointerDown={pushUndo}
                          onChange={(e) => handleUpdateSection(selectedId, { shadowDepth: parseInt(e.target.value) }, { recordUndo: false })}
                          className="w-full premium-range"
                        />
                      </div>
                    </div>
                  )}

                  {/* Accent Pill Settings */}
                  {renderAccordionHeader('accent', 'Accent Pill Bars', <Bookmark size={13} className="text-pink-400" />)}
                  {openAccordions.accent && (
                    <div className="p-3 bg-white/2.5 rounded-lg border border-white/5 space-y-3 mb-2">
                      <div>
                        <label className="block text-[11px] font-semibold text-slate-400 mb-1">Accent Placement</label>
                        <select
                          value={selectedSection.accentPosition || (selectedSection.color ? 'top' : 'none')}
                          onChange={(e) => handleUpdateSection(selectedId, { accentPosition: e.target.value })}
                          className="w-full premium-select"
                        >
                          <option value="none">No Accent Bar</option>
                          <option value="top">Top Edge</option>
                          <option value="bottom">Bottom Edge</option>
                          <option value="left">Left Edge</option>
                          <option value="right">Right Edge</option>
                        </select>
                      </div>
                      <div>
                        <label className="block text-[11px] font-semibold text-slate-400 mb-2">Accent Color</label>
                        <div className="flex flex-wrap gap-2 mb-2">
                          {Object.entries(NOTION_COLORS).map(([name, color]) => (
                            <button
                              key={name}
                              onClick={() => handleUpdateSection(selectedId, { color })}
                              className={`w-6 h-6 rounded-full border-2 transition-transform hover:scale-110 ${selectedSection.color === color ? 'border-white' : 'border-transparent'}`}
                              style={{ backgroundColor: color }}
                              title={name}
                            />
                          ))}
                          <button
                            onClick={() => handleUpdateSection(selectedId, { color: null })}
                            className={`w-6 h-6 rounded-full border-2 transition-transform hover:scale-110 ${!selectedSection.color ? 'border-white' : 'border-transparent'}`}
                            style={{
                              backgroundColor: '#333',
                              backgroundImage: 'linear-gradient(45deg,#444 25%,transparent 25%,transparent 75%,#444 75%,#444),linear-gradient(45deg,#444 25%,transparent 25%,transparent 75%,#444 75%,#444)',
                              backgroundSize: '8px 8px',
                              backgroundPosition: '0 0,4px 4px',
                            }}
                            title="None"
                          />
                        </div>
                        <div className="flex items-center gap-2">
                          <input
                            type="color"
                            value={selectedSection.color || '#8b5cf6'}
                            onPointerDown={pushUndo}
                            onChange={(e) => handleUpdateSection(selectedId, { color: e.target.value }, { recordUndo: false })}
                            className="w-8 h-8 rounded cursor-pointer border-0 bg-transparent p-0 shrink-0"
                          />
                          <input
                            type="text"
                            placeholder="#8b5cf6"
                            value={selectedSection.color || ''}
                            onFocus={pushUndo}
                            onChange={(e) => {
                              const val = e.target.value;
                              if (/^#[0-9a-fA-F]{6}$/.test(val)) handleUpdateSection(selectedId, { color: val }, { recordUndo: false });
                            }}
                            className="flex-1 font-mono text-slate-200"
                          />
                        </div>
                      </div>
                      <div>
                        <label className="flex items-center justify-between text-[11px] font-semibold text-slate-400 mb-1">
                          Accent Thickness <span>{selectedSection.accentHeight ?? 4}px</span>
                        </label>
                        <input
                          type="range" min="1" max="16" step="1"
                          value={selectedSection.accentHeight ?? 4}
                          onPointerDown={pushUndo}
                          onChange={(e) => handleUpdateSection(selectedId, { accentHeight: parseInt(e.target.value) }, { recordUndo: false })}
                          className="w-full premium-range"
                        />
                      </div>
                      <div className="grid grid-cols-2 gap-2 py-1">
                        <div>
                          <label className="block text-[10px] text-slate-500 mb-1">Caps Shape</label>
                          <select
                            value={selectedSection.accentCaps || 'flat'}
                            onChange={(e) => handleUpdateSection(selectedId, { accentCaps: e.target.value })}
                            className="w-full premium-select text-[11px] py-1"
                          >
                            <option value="flat">Square/Flat</option>
                            <option value="round">Rounded Caps</option>
                          </select>
                        </div>
                        <div>
                          <label className="block text-[10px] text-slate-500 mb-1">Accent Style</label>
                          <select
                            value={selectedSection.accentMode || 'solid'}
                            onChange={(e) => handleUpdateSection(selectedId, { accentMode: e.target.value })}
                            className="w-full premium-select text-[11px] py-1"
                          >
                            <option value="solid">Solid Block</option>
                            <option value="segmented">Segmented</option>
                          </select>
                        </div>
                      </div>
                    </div>
                  )}

                  {/* Icons & Badges */}
                  {renderAccordionHeader('icon', 'Icons & Badges', <Smile size={13} className="text-teal-400" />)}
                  {openAccordions.icon && (
                    <div className="p-3 bg-white/2.5 rounded-lg border border-white/5 space-y-3 mb-2">
                      <div>
                        <label className="block text-[11px] font-semibold text-slate-400 mb-2">Select Icon</label>
                        <div className="grid grid-cols-7 gap-0.5 max-h-36 overflow-y-auto p-1 bg-black/20 rounded-lg border border-white/5">
                          <button
                            onClick={() => handleUpdateSection(selectedId, { icon: null })}
                            title="No icon"
                            className={`w-8 h-8 rounded flex items-center justify-center border transition-all ${
                              !selectedSection.icon ? 'border-violet-500 bg-violet-500/20 text-violet-300' : 'border-white/5 hover:bg-white/5'
                            }`}
                          >
                            <X size={11} className="text-slate-500" />
                          </button>
                          {Object.entries(ICON_SET).map(([key, { label, els }]) => {
                            const active = selectedSection.icon === key;
                            return (
                              <button
                                key={key}
                                onClick={() => handleUpdateSection(selectedId, { icon: key })}
                                title={label}
                                className={`w-8 h-8 rounded flex items-center justify-center border transition-all ${
                                  active ? 'border-violet-500 bg-violet-500/20 text-violet-300' : 'border-white/5 hover:bg-white/5'
                                }`}
                              >
                                <svg width={15} height={15} viewBox="0 0 24 24" fill="none"
                                  stroke={active ? '#a78bfa' : '#94a3b8'} strokeWidth={2}
                                  strokeLinecap="round" strokeLinejoin="round">
                                  {els.map(([Tag, attrs], i) => <Tag key={i} {...attrs} />)}
                                </svg>
                              </button>
                            );
                          })}
                        </div>
                      </div>
                      <div>
                        <label className="block text-[11px] font-semibold text-slate-400 mb-1">Icon Color</label>
                        <div className="flex items-center gap-2">
                          <input
                            type="color"
                            value={selectedSection.iconColor || selectedSection.color || '#ffffff'}
                            onPointerDown={pushUndo}
                            onChange={(e) => handleUpdateSection(selectedId, { iconColor: e.target.value }, { recordUndo: false })}
                            className="w-8 h-8 rounded cursor-pointer border-0 bg-transparent p-0 shrink-0"
                          />
                          {selectedSection.iconColor ? (
                            <button
                              onClick={() => handleUpdateSection(selectedId, { iconColor: null })}
                              className="text-[11px] text-slate-400 hover:text-slate-200 transition-colors bg-white/5 hover:bg-white/10 px-2 py-1 rounded border border-white/5"
                            >
                              Reset
                            </button>
                          ) : (
                            <span className="text-[11px] text-slate-600 font-medium">Automatic</span>
                          )}
                        </div>
                      </div>
                      <div>
                        <label className="flex items-center justify-between text-[11px] font-semibold text-slate-400 mb-1">
                          Icon Size <span>{selectedSection.iconSize ?? 22}px</span>
                        </label>
                        <input
                          type="range" min="12" max="48" step="1"
                          value={selectedSection.iconSize ?? 22}
                          onPointerDown={pushUndo}
                          onChange={(e) => handleUpdateSection(selectedId, { iconSize: parseInt(e.target.value) }, { recordUndo: false })}
                          className="w-full premium-range"
                        />
                      </div>
                      <div>
                        <label className="flex items-center justify-between text-[11px] font-semibold text-slate-400 mb-1">
                          Icon Stroke <span>{selectedSection.iconStrokeWidth ?? 2}px</span>
                        </label>
                        <input
                          type="range" min="1" max="3" step="0.5"
                          value={selectedSection.iconStrokeWidth ?? 2}
                          onPointerDown={pushUndo}
                          onChange={(e) => handleUpdateSection(selectedId, { iconStrokeWidth: parseFloat(e.target.value) }, { recordUndo: false })}
                          className="w-full premium-range"
                        />
                      </div>
                      <div>
                        <label className="block text-[11px] font-semibold text-slate-400 mb-1">Icon Position</label>
                        <select
                          value={selectedSection.iconAlignment || 'left'}
                          onChange={(e) => handleUpdateSection(selectedId, { iconAlignment: e.target.value })}
                          className="w-full premium-select"
                        >
                          <option value="left">Left of Title</option>
                          <option value="right">Right of Card</option>
                          <option value="center">Centered in Card</option>
                        </select>
                      </div>
                      <div className="grid grid-cols-2 gap-2">
                        <div>
                          <label className="block text-[10px] text-slate-500 mb-1">Badge Enclosure</label>
                          <select
                            value={selectedSection.iconBg || 'none'}
                            onChange={(e) => handleUpdateSection(selectedId, { iconBg: e.target.value })}
                            className="w-full premium-select text-[11px] py-1"
                          >
                            <option value="none">No Badge</option>
                            <option value="circle">Circle</option>
                            <option value="squircle">Squircle</option>
                          </select>
                        </div>
                        <div>
                          <label className="flex items-center justify-between text-[10px] text-slate-500 mb-1">
                            Opacity <span>{Math.round((selectedSection.iconBgOpacity ?? 0.15) * 100)}%</span>
                          </label>
                          <input
                            type="range" min="0.05" max="0.80" step="0.05"
                            value={selectedSection.iconBgOpacity ?? 0.15}
                            onPointerDown={pushUndo}
                            onChange={(e) => handleUpdateSection(selectedId, { iconBgOpacity: parseFloat(e.target.value) }, { recordUndo: false })}
                            className="w-full premium-range mt-1"
                          />
                        </div>
                      </div>
                    </div>
                  )}

                  {/* Technical Annotations */}
                  {renderAccordionHeader('decorations', 'Technical Decor Stamps', <Info size={13} className="text-slate-400" />)}
                  {openAccordions.decorations && (
                    <div className="p-3 bg-white/2.5 rounded-lg border border-white/5 space-y-2 mb-2">
                      <label className="flex items-center gap-2 cursor-pointer select-none">
                        <input
                          type="checkbox"
                          checked={!!selectedSection.showCornerTicks}
                          onChange={(e) => handleUpdateSection(selectedId, { showCornerTicks: e.target.checked })}
                          className="rounded bg-white/5 border-white/10 text-violet-500 focus:ring-0 focus:ring-offset-0"
                        />
                        <span className="text-xs text-slate-300">Corner brackets</span>
                      </label>
                      <label className="flex items-center gap-2 cursor-pointer select-none">
                        <input
                          type="checkbox"
                          checked={!!selectedSection.showCrosshairs}
                          onChange={(e) => handleUpdateSection(selectedId, { showCrosshairs: e.target.checked })}
                          className="rounded bg-white/5 border-white/10 text-violet-500 focus:ring-0 focus:ring-offset-0"
                        />
                        <span className="text-xs text-slate-300">Center crosshairs</span>
                      </label>
                      <label className="flex items-center gap-2 cursor-pointer select-none">
                        <input
                          type="checkbox"
                          checked={!!selectedSection.showCoordinates}
                          onChange={(e) => handleUpdateSection(selectedId, { showCoordinates: e.target.checked })}
                          className="rounded bg-white/5 border-white/10 text-violet-500 focus:ring-0 focus:ring-offset-0"
                        />
                        <span className="text-xs text-slate-300">Coordinates (C,R)</span>
                      </label>
                      <label className="flex items-center gap-2 cursor-pointer select-none">
                        <input
                          type="checkbox"
                          checked={!!selectedSection.showSize}
                          onChange={(e) => handleUpdateSection(selectedId, { showSize: e.target.checked })}
                          className="rounded bg-white/5 border-white/10 text-violet-500 focus:ring-0 focus:ring-offset-0"
                        />
                        <span className="text-xs text-slate-300">Card dimensions (W&times;H)</span>
                      </label>
                    </div>
                  )}

                </div>

                {/* Actions */}
                <div className="flex gap-2 pt-2 border-t border-white/5">
                  <button
                    onClick={() => handleDuplicateSection(selectedId)}
                    className="flex-1 flex items-center justify-center gap-2 py-2 bg-white/5 hover:bg-white/10 border border-white/10 rounded-lg text-xs font-bold transition-all text-slate-200"
                  >
                    <Copy size={14} /> Duplicate
                  </button>
                  <button
                    onClick={() => handleDeleteSection(selectedId)}
                    className="flex-1 flex items-center justify-center gap-2 py-2 bg-red-500/10 hover:bg-red-500/20 border border-red-500/20 text-red-400 rounded-lg text-xs font-bold transition-all"
                  >
                    <Trash2 size={14} /> Delete
                  </button>
                </div>
              </div>
            </div>
          ) : (
            <div className="px-4 py-8 border-b border-white/5 text-center">
              <p className="text-xs text-slate-500">Select a section to customize styling</p>
            </div>
          )}

          {/* GLOBAL SETTINGS */}
          <div className="p-4">
            <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-4 flex items-center gap-2">
              <Grid3X3 size={12} /> Canvas & Grid Setup
            </h3>

            <div className="space-y-5">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs text-slate-500 mb-1">Total Columns</label>
                  <input
                    type="number" min="1" max="30"
                    value={config.cols}
                    onChange={(e) => setConfig({ ...config, cols: parseInt(e.target.value) || 15 })}
                    className="w-full text-slate-200"
                  />
                </div>
                <div>
                  <label className="block text-xs text-slate-500 mb-1">Total Rows</label>
                  <input
                    type="number" min="1" max="20"
                    value={config.rows}
                    onChange={(e) => setConfig({ ...config, rows: parseInt(e.target.value) || 7 })}
                    className="w-full text-slate-200"
                  />
                </div>
              </div>

              <div>
                <label className="flex items-center justify-between text-xs text-slate-500 mb-1">
                  Outer Margin (px) <span className="text-slate-400">{config.margin}</span>
                </label>
                <input
                  type="range" min="0" max="100"
                  value={config.margin}
                  onChange={(e) => setConfig({ ...config, margin: parseInt(e.target.value) })}
                  className="w-full"
                />
              </div>

              <div>
                <label className="flex items-center justify-between text-xs text-slate-500 mb-1">
                  Grid Gap (px) <span className="text-slate-400">{config.gap}</span>
                </label>
                <input
                  type="range" min="0" max="50"
                  value={config.gap}
                  onChange={(e) => setConfig({ ...config, gap: parseInt(e.target.value) })}
                  className="w-full"
                />
              </div>

              {/* Snap grid divisor */}
              <div>
                <label className="block text-xs text-slate-500 mb-2">
                  Snap Grid&nbsp;
                  <span className="text-slate-600 normal-case font-normal">
                    {isFreeSnap ? '— pixel free' : snapDivisor === 1 ? '— full cells' : `— ¹⁄${snapDivisor} cell`}
                  </span>
                </label>
                <div className="flex rounded-lg overflow-hidden border border-white/10">
                  {[1, 2, 4, 8].map(d => (
                    <button
                      key={d}
                      onClick={() => setConfig(prev => ({ ...prev, snapDivisor: d }))}
                      className={`flex-1 py-1.5 text-xs font-mono transition-all ${
                        !isFreeSnap && snapDivisor === d
                          ? 'bg-violet-600/80 text-white'
                          : 'bg-white/5 text-slate-400 hover:bg-white/10'
                      }`}
                    >
                      {d}&times;
                    </button>
                  ))}
                  <button
                    onClick={() => setConfig(prev => ({ ...prev, snapDivisor: 0 }))}
                    className={`flex-1 py-1.5 text-xs font-mono transition-all ${
                      isFreeSnap ? 'bg-violet-600/80 text-white' : 'bg-white/5 text-slate-400 hover:bg-white/10'
                    }`}
                  >
                    Free
                  </button>
                </div>
              </div>

              <div className="h-px bg-white/5"></div>

              <div>
                <label className="block text-xs text-slate-500 mb-2">Visual Theme</label>
                <select
                  value={config.themeId}
                  onChange={(e) => setConfig({ ...config, themeId: e.target.value })}
                  className="w-full text-slate-200"
                >
                  {Object.values(THEMES).map(t => (
                    <option key={t.id} value={t.id}>{t.name}</option>
                  ))}
                </select>
              </div>

              {/* Canvas background image */}
              <div>
                <label className="block text-xs text-slate-500 mb-2">Canvas Background Image</label>
                {config.bgImage ? (
                  <div className="space-y-2">
                    <div className="relative w-full h-16 rounded-lg overflow-hidden border border-white/10">
                      <img src={config.bgImage.dataUrl} alt="" className="w-full h-full object-cover" />
                      <button
                        onClick={() => setConfig(prev => { const { bgImage: _, ...rest } = prev; return rest; })}
                        className="absolute top-1 right-1 w-5 h-5 bg-black/60 hover:bg-black/80 rounded-md flex items-center justify-center text-white"
                      >
                        <X size={10} />
                      </button>
                    </div>
                    <select
                      value={config.bgImage.fit}
                      onChange={(e) => setConfig(prev => ({ ...prev, bgImage: { ...prev.bgImage, fit: e.target.value } }))}
                      className="w-full text-slate-200"
                    >
                      <option value="cover">Cover (crop to fill)</option>
                      <option value="contain">Contain (letterbox)</option>
                      <option value="fill">Fill (stretch)</option>
                    </select>
                  </div>
                ) : (
                  <label className="flex items-center justify-center gap-2 w-full py-2 bg-white/5 hover:bg-white/10 border border-dashed border-white/15 rounded-lg cursor-pointer text-xs text-slate-400 transition-all">
                    <Plus size={12} /> Upload Background
                    <input type="file" accept="image/*" className="hidden" onChange={handleCanvasBgImageUpload} />
                  </label>
                )}
              </div>

              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={config.showGridLines}
                  onChange={(e) => setConfig({ ...config, showGridLines: e.target.checked })}
                  className="rounded bg-white/5 border-white/10 text-violet-500 focus:ring-violet-500 focus:ring-offset-0"
                />
                <span className="text-sm text-slate-300">Show Placement Grid Lines</span>
              </label>

              <div className="space-y-3 pt-2 border-t border-white/5">
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={showRulers}
                    onChange={(e) => setShowRulers(e.target.checked)}
                    className="rounded bg-white/5 border-white/10 text-violet-500 focus:ring-violet-500 focus:ring-offset-0"
                  />
                  <span className="text-sm text-slate-300">Show Coordinate Rulers</span>
                </label>

                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={showSafeZones}
                    onChange={(e) => setShowSafeZones(e.target.checked)}
                    className="rounded bg-white/5 border-white/10 text-violet-500 focus:ring-violet-500 focus:ring-offset-0"
                  />
                  <span className="text-sm text-slate-300">Show Device Safe Zones</span>
                </label>

                {showSafeZones && (
                  <div className="pl-6 space-y-1 bg-white/5 p-2 rounded-lg border border-white/5 animate-fade-in">
                    <label className="block text-[10px] text-slate-500 uppercase tracking-wider font-semibold">Simulated Device</label>
                    <select
                      value={deviceKey}
                      onChange={(e) => setDeviceKey(e.target.value)}
                      className="w-full text-xs text-slate-200 bg-black/40 border border-white/10 rounded px-2 py-1"
                    >
                      {Object.entries(DEVICE_PRESETS).map(([key, dev]) => (
                        <option key={key} value={key}>{dev.name}</option>
                      ))}
                    </select>
                  </div>
                )}
              </div>

              <div className="pt-4 border-t border-white/5">
                <label className="block text-xs text-slate-500 mb-2 uppercase tracking-widest font-bold">Resolution Presets</label>
                <div className="grid grid-cols-1 gap-2">
                  {CANVAS_PRESETS.map(p => (
                    <button
                      key={p.id}
                      onClick={() => { setConfig(prev => ({ ...prev, width: p.width, height: p.height, cols: p.cols, rows: p.rows, margin: p.margin, gap: p.gap })); handleZoomToFit(p.width, p.height); }}
                      className="text-left px-3 py-2 text-[10px] bg-white/5 border border-white/5 hover:border-violet-500/30 hover:bg-white/10 rounded-lg transition-all text-slate-400 hover:text-slate-200"
                    >
                      {p.name}
                    </button>
                  ))}
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3 pt-4 border-t border-white/5">
                <div>
                  <label className="block text-xs text-slate-500 mb-1">Export Width</label>
                  <input
                    type="number"
                    value={config.width}
                    onChange={(e) => setConfig({ ...config, width: parseInt(e.target.value) || 1920 })}
                    className="w-full text-slate-200"
                  />
                </div>
                <div>
                  <label className="block text-xs text-slate-500 mb-1">Export Height</label>
                  <input
                    type="number"
                    value={config.height}
                    onChange={(e) => setConfig({ ...config, height: parseInt(e.target.value) || 1080 })}
                    className="w-full text-slate-200"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3 pt-3 border-t border-white/5">
                <div>
                  <label className="block text-xs text-slate-500 mb-1">Export DPI</label>
                  <select
                    value={config.exportDPR || 1}
                    onChange={(e) => setConfig({ ...config, exportDPR: parseInt(e.target.value) || 1 })}
                    className="w-full text-xs text-slate-200"
                  >
                    <option value="1">1x Standard</option>
                    <option value="2">2x High-DPI</option>
                    <option value="3">3x Ultra-DPI</option>
                  </select>
                </div>
                <div className="flex flex-col justify-end">
                  <label className="flex items-center gap-2 cursor-pointer pb-2">
                    <input
                      type="checkbox"
                      checked={!!config.transparentBg}
                      onChange={(e) => setConfig({ ...config, transparentBg: e.target.checked })}
                      className="rounded bg-white/5 border-white/10 text-violet-500 focus:ring-violet-500 focus:ring-offset-0"
                    />
                    <span className="text-xs text-slate-300">Transparent</span>
                  </label>
                </div>
              </div>

              {/* Grid cell size preview */}
              <div className="p-3 bg-violet-500/10 border border-violet-500/20 rounded-lg backdrop-blur-md">
                <div className="text-[10px] text-violet-400 font-bold uppercase tracking-tighter mb-1">Live Grid Metrics</div>
                <div className="flex justify-between items-center text-xs font-mono text-slate-300">
                  <span>Cell Size:</span>
                  <span>{Math.round(computeGridMath(config).cellW)}px &times; {Math.round(computeGridMath(config).cellH)}px</span>
                </div>
              </div>
            </div>
          </div>
        </aside>

      </div>
      <TemplateGalleryModal
        isOpen={isGalleryOpen}
        onClose={() => setIsGalleryOpen(false)}
        savedLayouts={savedLayouts}
        onLoadLayout={handleSelectLayoutFromGallery}
        onSaveLayout={saveLayout}
        onDeleteLayout={deleteLayout}
      />

      {/* #10 save confirmation toast */}
      {toast && (
        <div className="fixed bottom-6 left-1/2 -translate-x-1/2 z-[200] px-4 py-2.5 bg-emerald-600/90 backdrop-blur border border-emerald-500/40 text-white text-xs font-semibold rounded-xl shadow-xl animate-fade-in pointer-events-none">
          {toast}
        </div>
      )}
    </div>
  );
}

function MinusIcon(props) {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24"
      fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...props}>
      <line x1="5" y1="12" x2="19" y2="12" />
    </svg>
  );
}
