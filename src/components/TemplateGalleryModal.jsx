import React, { useState, useMemo } from 'react';
import { X, Search, Copy, Trash2, Edit3, LayoutTemplate, Database, Check, ExternalLink } from 'lucide-react';
import { THEMES } from '../lib/themes';
import { TEMPLATES } from '../lib/templates';
import { computeGridMath, computeSectionRect } from '../lib/layoutMath';

// --- HELPERS ---

function formatRelativeTime(timestamp) {
  if (!timestamp) return '';
  const now = Date.now();
  const diffMs = now - timestamp;
  const diffSec = Math.floor(diffMs / 1000);
  const diffMin = Math.floor(diffSec / 60);
  const diffHr = Math.floor(diffMin / 60);
  const diffDays = Math.floor(diffHr / 24);

  if (diffSec < 60) return 'Just now';
  if (diffMin < 60) return `${diffMin}m ago`;
  if (diffHr < 24) return `${diffHr}h ago`;
  if (diffDays === 1) return 'Yesterday';
  if (diffDays < 7) return `${diffDays}d ago`;
  return new Date(timestamp).toLocaleDateString(undefined, {
    month: 'short',
    day: 'numeric',
    year: 'numeric'
  });
}

// --- MINI LAYOUT PREVIEW COMPONENT ---

function MiniLayoutPreview({ config, sections }) {
  const theme = THEMES[config.themeId] || THEMES.dark;
  const layoutMath = useMemo(() => computeGridMath(config), [config]);

  return (
    <svg
      viewBox={`0 0 ${config.width} ${config.height}`}
      className="w-full h-full block"
      xmlns="http://www.w3.org/2000/svg"
    >
      {/* Base background color */}
      <rect width="100%" height="100%" fill={theme.bg} />

      {/* Optional canvas-level background image */}
      {config.bgImage && (
        <image
          href={config.bgImage.dataUrl}
          x={0}
          y={0}
          width={config.width}
          height={config.height}
          preserveAspectRatio="xMidYMid slice"
        />
      )}

      {/* Grid lines */}
      {config.showGridLines && (
        <g opacity={0.12}>
          {Array.from({ length: config.cols - 1 }).map((_, i) => {
            const x = config.margin + (i + 1) * (layoutMath.cellW + config.gap) - config.gap / 2;
            return (
              <line
                key={`v-${i}`}
                x1={x}
                y1={config.margin}
                x2={x}
                y2={config.height - config.margin}
                stroke={theme.text}
                strokeWidth={1.5}
                strokeDasharray="3 6"
              />
            );
          })}
          {Array.from({ length: config.rows - 1 }).map((_, i) => {
            const y = config.margin + (i + 1) * (layoutMath.cellH + config.gap) - config.gap / 2;
            return (
              <line
                key={`h-${i}`}
                x1={config.margin}
                y1={y}
                x2={config.width - config.margin}
                y2={y}
                stroke={theme.text}
                strokeWidth={1.5}
                strokeDasharray="3 6"
              />
            );
          })}
        </g>
      )}

      {/* Sections */}
      {sections.map((s) => {
        const { x, y, w, h } = computeSectionRect(s, config, layoutMath);
        const rx = s.cornerRadius ?? 12;
        const fillColor = s.fillColor ?? theme.sectionBg;

        return (
          <g key={s.id} transform={`translate(${x}, ${y})`}>
            {/* Main block */}
            <rect
              x={0}
              y={0}
              width={w}
              height={h}
              fill={fillColor}
              stroke={theme.sectionBorder}
              strokeWidth={2}
              rx={rx}
            />

            {/* Accent bar */}
            {s.color && (
              <rect
                x={0}
                y={0}
                width={w}
                height={Math.max(4, h * 0.05)}
                fill={s.color}
                rx={2}
              />
            )}
          </g>
        );
      })}
    </svg>
  );
}

// --- MAIN GALLERY MODAL ---

export default function TemplateGalleryModal({
  isOpen,
  onClose,
  savedLayouts,
  onLoadLayout,
  onSaveLayout,
  onDeleteLayout
}) {
  const [activeTab, setActiveTab] = useState('blueprints'); // 'blueprints' | 'custom'
  const [searchQuery, setSearchQuery] = useState('');
  const [renamingId, setRenamingId] = useState(null);
  const [renameValue, setRenameValue] = useState('');

  // 1. Process Built-in Blueprints
  const filteredBlueprints = useMemo(() => {
    return TEMPLATES.filter((t) =>
      t.name.toLowerCase().includes(searchQuery.toLowerCase())
    );
  }, [searchQuery]);

  // 2. Process Custom Saved Layouts
  const filteredCustomLayouts = useMemo(() => {
    return savedLayouts.filter((l) =>
      l.title.toLowerCase().includes(searchQuery.toLowerCase())
    );
  }, [savedLayouts, searchQuery]);

  if (!isOpen) return null;

  const handleStartRename = (e, layout) => {
    e.stopPropagation();
    setRenamingId(layout.id);
    setRenameValue(layout.title);
  };

  const handleSaveRename = (e, layout) => {
    e.stopPropagation();
    if (renameValue.trim() && renameValue.trim() !== layout.title) {
      onSaveLayout(layout.id, renameValue.trim(), layout.config, layout.sections);
    }
    setRenamingId(null);
  };

  const handleDuplicate = (e, layout) => {
    e.stopPropagation();
    const newId = Math.random().toString(36).substr(2, 9);
    onSaveLayout(
      newId,
      `${layout.title} Copy`,
      JSON.parse(JSON.stringify(layout.config)),
      JSON.parse(JSON.stringify(layout.sections))
    );
  };

  const handleDelete = (e, layout) => {
    e.stopPropagation();
    if (confirm(`Are you sure you want to delete layout "${layout.title}"?`)) {
      onDeleteLayout(layout.id);
    }
  };

  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-md flex items-center justify-center z-[100] p-4 transition-all">
      <div className="glass-panel-dark rounded-xl max-w-5xl w-full h-[80vh] flex flex-col shadow-2xl overflow-hidden animate-in zoom-in-95 duration-200">
        {/* MODAL HEADER */}
        <div className="px-6 py-4 border-b border-white/5 flex items-center justify-between shrink-0">
          <div className="flex items-center gap-2">
            <LayoutTemplate className="text-violet-500" size={20} />
            <div>
              <h2 className="text-base font-semibold text-white">Layout Gallery & Starter Blueprints</h2>
              <p className="text-xs text-slate-500">Choose a default starting wireframe or manage your custom layout library.</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-white/5 transition-colors"
          >
            <X size={18} />
          </button>
        </div>

        {/* MODAL SEARCH & TABS */}
        <div className="px-6 py-3 border-b border-white/5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 shrink-0 bg-white/(0.02)">
          <div className="flex rounded-lg bg-white/5 p-0.5 border border-white/5 shrink-0 self-start">
            <button
              onClick={() => setActiveTab('blueprints')}
              className={`flex items-center gap-1.5 px-4 py-1.5 text-xs font-semibold rounded-md transition-all ${
                activeTab === 'blueprints'
                  ? 'bg-violet-600 text-white shadow-md shadow-violet-900/20'
                  : 'text-slate-400 hover:text-slate-200 hover:bg-white/5'
              }`}
            >
              <LayoutTemplate size={13} />
              Starter Blueprints ({filteredBlueprints.length})
            </button>
            <button
              onClick={() => setActiveTab('custom')}
              className={`flex items-center gap-1.5 px-4 py-1.5 text-xs font-semibold rounded-md transition-all ${
                activeTab === 'custom'
                  ? 'bg-violet-600 text-white shadow-md shadow-violet-900/20'
                  : 'text-slate-400 hover:text-slate-200 hover:bg-white/5'
              }`}
            >
              <Database size={13} />
              My Custom Designs ({filteredCustomLayouts.length})
            </button>
          </div>

          <div className="relative w-full sm:max-w-xs">
            <Search className="absolute left-3 top-2.5 text-slate-400" size={14} />
            <input
              type="text"
              placeholder="Search layout designs..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="premium-input w-full pl-9 pr-4 py-1.5 text-xs"
            />
          </div>
        </div>

        {/* GALLERY GRID GRID */}
        <div className="flex-1 overflow-y-auto p-6 bg-transparent">
          {activeTab === 'blueprints' ? (
            /* BLUEPRINTS TAB */
            filteredBlueprints.length > 0 ? (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {filteredBlueprints.map((blueprint, idx) => (
                  <div
                    key={idx}
                    onClick={() => onLoadLayout(blueprint)}
                    className="group bg-white/5 border border-white/10 hover:border-violet-500/40 rounded-lg overflow-hidden flex flex-col cursor-pointer transition-all hover:-translate-y-0.5 hover:shadow-xl hover:shadow-violet-950/10 hover:bg-white/10"
                  >
                    {/* Visual Preview */}
                    <div className="aspect-video bg-black/40 border-b border-white/5 overflow-hidden relative">
                      <MiniLayoutPreview config={blueprint.config} sections={blueprint.sections} />
                      <div className="absolute inset-0 bg-violet-950/20 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                        <span className="px-3 py-1.5 bg-violet-600 text-white text-xs font-semibold rounded-lg flex items-center gap-1.5 shadow-lg shadow-violet-900/30">
                          Use Template <ExternalLink size={12} />
                        </span>
                      </div>
                    </div>

                    {/* Metadata */}
                    <div className="p-4 flex-1 flex flex-col justify-between">
                      <div>
                        <h3 className="text-xs font-bold text-white uppercase tracking-wider truncate mb-1">
                          {blueprint.name}
                        </h3>
                        <p className="text-[10px] text-slate-400 font-mono">
                          {blueprint.config.cols} &times; {blueprint.config.rows} Grid ({blueprint.sections.length} sections)
                        </p>
                      </div>
                      <div className="mt-3 pt-3 border-t border-white/5 flex items-center justify-between">
                        <span className="text-[9px] px-2 py-0.5 rounded bg-white/5 border border-white/5 text-slate-300 font-medium">
                          Built-in Preset
                        </span>
                        <span className="text-[10px] text-violet-400 font-semibold group-hover:text-violet-300 group-hover:underline">
                          Load Template
                        </span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="flex flex-col items-center justify-center h-full text-slate-500 py-12">
                <LayoutTemplate size={32} className="text-slate-600 mb-2" />
                <p className="text-xs">No blueprints match your search criteria</p>
              </div>
            )
          ) : (
            /* CUSTOM DESIGNS TAB */
            filteredCustomLayouts.length > 0 ? (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {filteredCustomLayouts.map((layout) => (
                  <div
                    key={layout.id}
                    onClick={() => onLoadLayout(layout)}
                    className="group bg-white/5 border border-white/10 hover:border-violet-500/40 rounded-lg overflow-hidden flex flex-col cursor-pointer transition-all hover:-translate-y-0.5 hover:shadow-xl hover:shadow-violet-950/10 hover:bg-white/10"
                  >
                    {/* Visual Preview */}
                    <div className="aspect-video bg-black/40 border-b border-white/5 overflow-hidden relative">
                      <MiniLayoutPreview config={layout.config} sections={layout.sections} />
                      <div className="absolute inset-0 bg-violet-950/20 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                        <span className="px-3 py-1.5 bg-violet-600 text-white text-xs font-semibold rounded-lg flex items-center gap-1.5 shadow-lg shadow-violet-900/30">
                          Open Layout <ExternalLink size={12} />
                        </span>
                      </div>
                    </div>

                    {/* Metadata */}
                    <div className="p-4 flex-1 flex flex-col justify-between">
                      <div>
                        {renamingId === layout.id ? (
                          <div className="flex items-center gap-1.5" onClick={(e) => e.stopPropagation()}>
                            <input
                              type="text"
                              value={renameValue}
                              onChange={(e) => setRenameValue(e.target.value)}
                              className="premium-input px-2 py-1 text-xs w-full"
                              autoFocus
                              onKeyDown={(e) => {
                                if (e.key === 'Enter') handleSaveRename(e, layout);
                                if (e.key === 'Escape') setRenamingId(null);
                              }}
                            />
                            <button
                              onClick={(e) => handleSaveRename(e, layout)}
                              className="p-1 text-emerald-400 hover:bg-white/5 rounded"
                            >
                              <Check size={14} />
                            </button>
                            <button
                              onClick={(e) => setRenamingId(null)}
                              className="p-1 text-slate-400 hover:bg-white/5 rounded"
                            >
                              <X size={14} />
                            </button>
                          </div>
                        ) : (
                          <div className="flex items-center justify-between gap-2">
                            <h3 className="text-xs font-bold text-white uppercase tracking-wider truncate mb-1">
                              {layout.title}
                            </h3>
                            <button
                              onClick={(e) => handleStartRename(e, layout)}
                              className="p-1 text-slate-400 hover:text-slate-200 hover:bg-white/5 rounded opacity-0 group-hover:opacity-100 transition-opacity shrink-0"
                              title="Rename Layout"
                            >
                              <Edit3 size={11} />
                            </button>
                          </div>
                        )}
                        <p className="text-[10px] text-slate-400 font-mono mt-0.5">
                          {layout.config.cols} &times; {layout.config.rows} Grid ({layout.sections.length} sections)
                        </p>
                      </div>
                      <div className="mt-4 pt-3 border-t border-white/5 flex items-center justify-between gap-1">
                        <span className="text-[9px] text-slate-400">
                          {formatRelativeTime(layout.updatedAt)}
                        </span>
                        <div className="flex items-center gap-1.5" onClick={(e) => e.stopPropagation()}>
                          <button
                            onClick={(e) => handleDuplicate(e, layout)}
                            className="p-1.5 bg-white/5 border border-white/5 hover:border-white/10 hover:bg-white/10 rounded-md text-slate-400 hover:text-slate-200 transition-colors"
                            title="Duplicate Layout"
                          >
                            <Copy size={12} />
                          </button>
                          <button
                            onClick={(e) => handleDelete(e, layout)}
                            className="p-1.5 bg-red-500/10 border border-red-500/20 hover:border-red-500/30 hover:bg-red-500/20 rounded-md text-red-400 transition-colors"
                            title="Delete Layout"
                          >
                            <Trash2 size={12} />
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="flex flex-col items-center justify-center h-full text-slate-400 py-12 border border-dashed border-white/10 rounded-xl">
                <Database size={32} className="text-slate-500 mb-2" />
                <p className="text-xs mb-1 font-semibold text-slate-300">Your custom library is empty</p>
                <p className="text-[11px] text-slate-400 max-w-xs text-center">Save layouts from the main sidebar editor using the "Save Current Layout" button to see them here.</p>
              </div>
            )
          )}
        </div>
      </div>
    </div>
  );
}
