import React, { useEffect, useState } from 'react';
import { X, Download, AlertCircle, CheckCircle } from 'lucide-react';

export default function ExportPreviewModal({ isOpen, onClose, svgRef, config, theme, onExport }) {
  const [previewUrl, setPreviewUrl] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(false);

  useEffect(() => {
    if (!isOpen || !svgRef?.current) return;
    setLoading(true);
    setPreviewUrl(null);
    setError(false);

    setTimeout(() => {
      try {
        const svgData = new XMLSerializer().serializeToString(svgRef.current);
        const blob = new Blob([svgData], { type: 'image/svg+xml;charset=utf-8' });
        const url = URL.createObjectURL(blob);
        const scale = Math.min(1, 760 / config.width);
        const canvas = document.createElement('canvas');
        canvas.width  = Math.round(config.width  * scale);
        canvas.height = Math.round(config.height * scale);
        const ctx = canvas.getContext('2d');
        const img = new Image();
        img.onload = () => {
          ctx.fillStyle = theme.bg;
          ctx.fillRect(0, 0, canvas.width, canvas.height);
          ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
          URL.revokeObjectURL(url);
          setPreviewUrl(canvas.toDataURL('image/png'));
          setLoading(false);
        };
        img.onerror = () => { URL.revokeObjectURL(url); setError(true); setLoading(false); };
        img.src = url;
      } catch {
        setError(true);
        setLoading(false);
      }
    }, 60);
  }, [isOpen]); // eslint-disable-line react-hooks/exhaustive-deps

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[300] flex items-center justify-center">
      <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={onClose} />
      <div className="relative z-10 bg-[#14151f] border border-white/10 rounded-2xl shadow-2xl w-full max-w-2xl mx-4">
        <div className="flex items-center justify-between p-4 border-b border-white/5">
          <h3 className="text-sm font-semibold text-white">Export Preview</h3>
          <button onClick={onClose} className="p-1 text-slate-500 hover:text-white transition-colors rounded-md hover:bg-white/5">
            <X size={16} />
          </button>
        </div>
        <div className="p-4">
          <div className="aspect-video bg-black/30 rounded-lg overflow-hidden border border-white/5 flex items-center justify-center mb-4">
            {loading && (
              <span className="text-xs text-slate-500 animate-pulse">Rendering preview…</span>
            )}
            {!loading && error && (
              <div className="flex flex-col items-center gap-2 text-slate-600">
                <AlertCircle size={24} />
                <span className="text-xs">Preview unavailable</span>
              </div>
            )}
            {!loading && previewUrl && (
              <img src={previewUrl} alt="Export preview" className="w-full h-full object-contain" />
            )}
          </div>
          <div className="flex items-center gap-2 mb-4 p-2.5 bg-emerald-500/5 border border-emerald-500/15 rounded-lg">
            <CheckCircle size={13} className="text-emerald-400 shrink-0" />
            <span className="text-[10px] text-slate-400">
              Exports at <span className="font-mono text-slate-300">{config.width}×{config.height}px</span> · Selection handles and rulers are stripped · Grid lines respect the Show Grid Lines setting
            </span>
          </div>
          <div className="flex gap-2">
            <button onClick={onClose} className="flex-1 py-2 text-xs text-slate-400 hover:text-white bg-white/5 hover:bg-white/10 border border-white/5 rounded-lg transition-all">
              Cancel
            </button>
            <button
              onClick={() => { onExport(); onClose(); }}
              className="flex-1 flex items-center justify-center gap-2 py-2 text-xs font-semibold bg-violet-600 hover:bg-violet-500 text-white rounded-lg transition-all"
            >
              <Download size={14} /> Export PNG
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
