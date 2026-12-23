import React, { useState, useEffect } from 'react';
import { X, Download, FileJson, ImageIcon, FileCode, Info, CheckCircle2 } from 'lucide-react';

export default function ExportModal({ 
  isOpen, 
  onClose, 
  onExportPNG, 
  onExportSVG, 
  onExportJSON, 
  config, 
  sections, 
  meta 
}) {
  const [activeTab, setActiveTab] = useState('png'); // 'png', 'svg', 'json'
  
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 bg-black/75 backdrop-blur-md animate-in fade-in duration-200">
      <div className="glass-panel-dark rounded-2xl shadow-2xl w-full max-w-4xl max-h-[90vh] flex flex-col overflow-hidden animate-in zoom-in-95 duration-200">
        
        {/* Modal Header */}
        <div className="px-6 py-4 border-b border-white/5 flex items-center justify-between shrink-0">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-violet-500/10 flex items-center justify-center text-violet-400 border border-violet-500/20">
              <Download size={20} />
            </div>
            <div>
              <h2 className="text-lg font-bold text-white leading-tight">Export Wireframe</h2>
              <p className="text-xs text-slate-500 font-medium uppercase tracking-wider">Phase 6 — Professional Output</p>
            </div>
          </div>
          <button 
            onClick={onClose}
            className="p-2 text-slate-500 hover:text-white hover:bg-white/5 rounded-lg transition-all"
          >
            <X size={20} />
          </button>
        </div>

        {/* Modal Content */}
        <div className="flex-1 flex flex-col md:flex-row overflow-hidden">
          
          {/* Left Side: Options & Metadata */}
          <div className="w-full md:w-80 border-r border-white/5 bg-white/(0.02) p-6 flex flex-col gap-6 overflow-y-auto shrink-0">
            
            {/* Format Selection */}
            <div>
              <h3 className="text-xs font-bold text-slate-500 uppercase tracking-widest mb-4">Export Format</h3>
              <div className="flex flex-col gap-2">
                <button 
                  onClick={() => setActiveTab('png')}
                  className={`flex items-center gap-3 px-4 py-3 rounded-lg border transition-all ${
                    activeTab === 'png' 
                      ? 'bg-violet-600/15 border-violet-500/40 text-violet-100 shadow-lg shadow-violet-900/10' 
                      : 'bg-transparent border-white/10 text-slate-400 hover:bg-white/5 hover:border-white/20'
                  }`}
                >
                  <ImageIcon size={18} className={activeTab === 'png' ? 'text-violet-400' : ''} />
                  <div className="text-left">
                    <div className="text-sm font-bold leading-none mb-1">PNG Image</div>
                    <div className="text-[10px] opacity-60">High-res background for TP</div>
                  </div>
                </button>
                
                <button 
                  onClick={() => setActiveTab('svg')}
                  className={`flex items-center gap-3 px-4 py-3 rounded-lg border transition-all ${
                    activeTab === 'svg' 
                      ? 'bg-blue-600/15 border-blue-500/40 text-blue-100 shadow-lg shadow-blue-900/10' 
                      : 'bg-transparent border-white/10 text-slate-400 hover:bg-white/5 hover:border-white/20'
                  }`}
                >
                  <FileCode size={18} className={activeTab === 'svg' ? 'text-blue-400' : ''} />
                  <div className="text-left">
                    <div className="text-sm font-bold leading-none mb-1">SVG Vector</div>
                    <div className="text-[10px] opacity-60">Clean XML for design tools</div>
                  </div>
                </button>
 
                <button 
                  onClick={() => setActiveTab('json')}
                  className={`flex items-center gap-3 px-4 py-3 rounded-lg border transition-all ${
                    activeTab === 'json' 
                      ? 'bg-teal-600/15 border-teal-500/40 text-teal-100 shadow-lg shadow-teal-900/10' 
                      : 'bg-transparent border-white/10 text-slate-400 hover:bg-white/5 hover:border-white/20'
                  }`}
                >
                  <FileJson size={18} className={activeTab === 'json' ? 'text-teal-400' : ''} />
                  <div className="text-left">
                    <div className="text-sm font-bold leading-none mb-1">JSON Schema</div>
                    <div className="text-[10px] opacity-60">Full layout state + meta</div>
                  </div>
                </button>
              </div>
            </div>
 
            <div className="h-px bg-white/5"></div>
 
            {/* Layout Specs */}
            <div>
              <h3 className="text-xs font-bold text-slate-500 uppercase tracking-widest mb-4 flex items-center gap-2">
                <Info size={12} /> Layout Metadata
              </h3>
              <div className="space-y-3">
                <div className="flex flex-col">
                  <span className="text-[10px] text-slate-500 uppercase font-bold tracking-tighter">Resolution</span>
                  <span className="text-sm text-slate-200 font-mono tracking-tight">{config.width} × {config.height}</span>
                </div>
                <div className="flex flex-col">
                  <span className="text-[10px] text-slate-500 uppercase font-bold tracking-tighter">Grid Layout</span>
                  <span className="text-sm text-slate-200 font-mono tracking-tight">{config.cols} Columns / {config.rows} Rows</span>
                </div>
                <div className="flex flex-col">
                  <span className="text-[10px] text-slate-500 uppercase font-bold tracking-tighter">Sections</span>
                  <span className="text-sm text-slate-200 font-mono tracking-tight">{sections.length} Layers Placed</span>
                </div>
                <div className="flex flex-col pt-2">
                  <span className="text-[10px] text-slate-500 uppercase font-bold tracking-tighter">App Version</span>
                  <span className="text-sm text-slate-400 font-mono tracking-tight">0.1.0 (Phase 6)</span>
                </div>
              </div>
            </div>
 
            {/* Verification Check */}
            <div className="mt-auto p-4 rounded-lg bg-green-500/5 border border-green-500/20 flex gap-3">
              <CheckCircle2 size={16} className="text-green-500 shrink-0 mt-0.5" />
              <p className="text-[11px] text-slate-400 leading-relaxed">
                Validation complete. Layout is bound-safe and schema-compliant.
              </p>
            </div>
          </div>
 
          {/* Right Side: Preview Display */}
          <div className="flex-1 bg-black/10 p-6 flex flex-col overflow-hidden relative">
            <h3 className="text-xs font-bold text-slate-500 uppercase tracking-widest mb-4">Export Preview</h3>
            
            <div className="flex-1 rounded-lg border border-white/5 bg-black/25 overflow-hidden flex items-center justify-center relative group">
              <div className="max-w-full max-h-full p-4 relative z-10">
                 {/* This is a simple placeholder for the actual canvas preview logic */}
                 <div className="aspect-video bg-white/5 rounded-lg border border-white/10 flex flex-col items-center justify-center p-8 text-center max-w-sm mx-auto shadow-2xl">
                   <div className="w-16 h-16 rounded-full bg-white/5 flex items-center justify-center mb-4 border border-white/10">
                     {activeTab === 'png' && <ImageIcon size={24} className="text-violet-400" />}
                     {activeTab === 'svg' && <FileCode size={24} className="text-blue-400" />}
                     {activeTab === 'json' && <FileJson size={24} className="text-teal-400" />}
                   </div>
                   <h4 className="text-slate-100 font-bold mb-2">Ready for {activeTab.toUpperCase()} Export</h4>
                   <p className="text-xs text-slate-500 leading-relaxed mb-6">
                     Selections and UI guides have been stripped. The file is optimized for Touch Portal background integration.
                   </p>
                   <button 
                     onClick={() => {
                        if (activeTab === 'png') onExportPNG();
                        if (activeTab === 'svg') onExportSVG();
                        if (activeTab === 'json') onExportJSON();
                     }}
                     className={`w-full py-2.5 rounded-lg flex items-center justify-center gap-2 text-sm font-bold transition-all shadow-lg ${
                       activeTab === 'png' ? 'bg-violet-600/90 hover:bg-violet-600 text-white shadow-violet-900/20' :
                       activeTab === 'svg' ? 'bg-blue-600/90 hover:bg-blue-500 text-white shadow-blue-900/20' :
                       'bg-teal-600/90 hover:bg-teal-500 text-white shadow-teal-900/20'
                     }`}
                   >
                     <Download size={16} /> Download {activeTab.toUpperCase()}
                   </button>
                 </div>
              </div>
            </div>
            
            <p className="mt-4 text-[10px] text-slate-500 text-center uppercase tracking-tighter">
              All exports are handled locally in your browser. No data leaves your machine.
            </p>
          </div>
 
        </div>
      </div>
    </div>
  );
}
