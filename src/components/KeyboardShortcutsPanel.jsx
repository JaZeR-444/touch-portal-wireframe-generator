import React, { useEffect } from 'react';
import { X, Keyboard } from 'lucide-react';

const GROUPS = [
  {
    label: 'Global',
    shortcuts: [
      { keys: ['Ctrl', 'Z'], action: 'Undo' },
      { keys: ['Ctrl', 'Shift', 'Z'], action: 'Redo' },
      { keys: ['Ctrl', 'A'], action: 'Select All' },
      { keys: ['Ctrl', 'K'], action: 'Command Palette' },
      { keys: ['Ctrl', '/'], action: 'Toggle Shortcuts' },
    ],
  },
  {
    label: 'Selection',
    shortcuts: [
      { keys: ['Ctrl', 'D'], action: 'Duplicate Selected' },
      { keys: ['Del'], action: 'Delete Selected' },
      { keys: ['Shift', 'Click'], action: 'Add to Selection' },
      { keys: ['Esc'], action: 'Deselect All' },
      { keys: ['↑ ↓ ← →'], action: 'Nudge Selected' },
    ],
  },
  {
    label: 'Canvas',
    shortcuts: [
      { keys: ['Space', 'Drag'], action: 'Pan Canvas' },
      { keys: ['Middle Drag'], action: 'Pan Canvas' },
      { keys: ['Ctrl', 'Scroll'], action: 'Zoom In / Out' },
      { keys: ['Scroll'], action: 'Pan Up / Down' },
      { keys: ['Shift', 'Scroll'], action: 'Pan Left / Right' },
    ],
  },
];

export default function KeyboardShortcutsPanel({ isOpen, onClose }) {
  useEffect(() => {
    if (!isOpen) return;
    const handler = (e) => { if (e.key === 'Escape') onClose(); };
    document.addEventListener('keydown', handler);
    return () => document.removeEventListener('keydown', handler);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[300] flex items-center justify-center">
      <div className="absolute inset-0 bg-black/50 backdrop-blur-sm" onClick={onClose} />
      <div className="relative z-10 bg-[#14151f] border border-white/10 rounded-2xl shadow-2xl w-full max-w-md mx-4">
        <div className="flex items-center justify-between p-4 border-b border-white/5">
          <div className="flex items-center gap-2">
            <Keyboard size={16} className="text-violet-400" />
            <h3 className="text-sm font-semibold text-white">Keyboard Shortcuts</h3>
          </div>
          <button onClick={onClose} className="p-1 text-slate-500 hover:text-white transition-colors rounded-md hover:bg-white/5">
            <X size={16} />
          </button>
        </div>
        <div className="p-4 space-y-4 max-h-[70vh] overflow-y-auto">
          {GROUPS.map(({ label, shortcuts }) => (
            <div key={label}>
              <div className="text-[10px] font-bold text-slate-600 uppercase tracking-widest mb-2">{label}</div>
              <div className="space-y-0.5">
                {shortcuts.map(({ keys, action }, i) => (
                  <div key={i} className="flex items-center justify-between py-1.5 px-2 rounded-lg hover:bg-white/3">
                    <span className="text-xs text-slate-400">{action}</span>
                    <div className="flex items-center gap-1">
                      {keys.map((k, j) => (
                        <span key={j} className="px-1.5 py-0.5 bg-white/5 border border-white/10 rounded text-[10px] font-mono text-slate-300">{k}</span>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
        <div className="p-3 border-t border-white/5 text-center">
          <p className="text-[10px] text-slate-600">Press <span className="font-mono text-slate-500">Ctrl+/</span> to toggle this panel</p>
        </div>
      </div>
    </div>
  );
}
