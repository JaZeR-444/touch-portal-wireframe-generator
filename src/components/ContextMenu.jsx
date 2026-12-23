import React, { useEffect, useRef } from 'react';
import { Copy, Trash2, Lock, Unlock, ChevronUp, ChevronDown } from 'lucide-react';

const MenuItem = ({ icon: Icon, label, onClick, destructive, disabled }) => (
  <button
    onMouseDown={(e) => { e.stopPropagation(); }}
    onClick={onClick}
    disabled={disabled}
    className={`w-full flex items-center gap-2.5 px-3 py-1.5 text-xs rounded-lg transition-all disabled:opacity-40 disabled:cursor-not-allowed ${
      destructive
        ? 'text-red-400 hover:bg-red-500/10 hover:text-red-300'
        : 'text-slate-300 hover:bg-white/8 hover:text-white'
    }`}
  >
    <Icon size={13} />
    {label}
  </button>
);

const Sep = () => <div className="h-px bg-white/5 my-1 mx-2" />;

export default function ContextMenu({ x, y, section, onClose, onDuplicate, onDelete, onToggleLock, onReorderUp, onReorderDown }) {
  const ref = useRef(null);

  useEffect(() => {
    const handleDown = (e) => { if (ref.current && !ref.current.contains(e.target)) onClose(); };
    const handleKey  = (e) => { if (e.key === 'Escape') onClose(); };
    document.addEventListener('mousedown', handleDown);
    document.addEventListener('keydown', handleKey);
    return () => {
      document.removeEventListener('mousedown', handleDown);
      document.removeEventListener('keydown', handleKey);
    };
  }, [onClose]);

  const ax = Math.min(x, window.innerWidth - 200);
  const ay = Math.min(y, window.innerHeight - 220);

  const wrap = (fn) => () => { fn(); onClose(); };

  return (
    <div
      ref={ref}
      style={{ position: 'fixed', left: ax, top: ay, zIndex: 500 }}
      className="bg-[#14151f]/97 border border-white/10 rounded-xl shadow-2xl p-1.5 backdrop-blur-md w-48 animate-fade-in"
      onContextMenu={(e) => e.preventDefault()}
    >
      <div className="px-3 py-1.5 mb-0.5">
        <span className="text-[10px] text-slate-500 font-semibold uppercase tracking-wider truncate block">{section.title}</span>
      </div>
      <Sep />
      <MenuItem icon={Copy}                          label="Duplicate"          onClick={wrap(onDuplicate)} />
      <MenuItem icon={section.locked ? Unlock : Lock} label={section.locked ? 'Unlock' : 'Lock'} onClick={wrap(onToggleLock)} />
      <Sep />
      <MenuItem icon={ChevronUp}   label="Bring Forward"  onClick={wrap(onReorderUp)} />
      <MenuItem icon={ChevronDown} label="Send Backward"  onClick={wrap(onReorderDown)} />
      <Sep />
      <MenuItem icon={Trash2} label="Delete" onClick={wrap(onDelete)} destructive disabled={section.locked} />
    </div>
  );
}
