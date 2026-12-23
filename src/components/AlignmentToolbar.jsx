import React from 'react';

const BTN = 'p-1.5 rounded-md text-slate-400 hover:text-white hover:bg-white/10 border border-transparent hover:border-white/10 transition-all disabled:opacity-30 disabled:cursor-not-allowed flex items-center justify-center';

function AlignLeftIcon() {
  return <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="3" y1="3" x2="3" y2="21"/><rect x="7" y="7" width="6" height="4" rx="1"/><rect x="7" y="13" width="10" height="4" rx="1"/></svg>;
}
function AlignCenterHIcon() {
  return <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="12" y1="3" x2="12" y2="21"/><rect x="5" y="7" width="6" height="4" rx="1"/><rect x="3" y="13" width="10" height="4" rx="1"/></svg>;
}
function AlignRightIcon() {
  return <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="21" y1="3" x2="21" y2="21"/><rect x="11" y="7" width="6" height="4" rx="1"/><rect x="7" y="13" width="10" height="4" rx="1"/></svg>;
}
function AlignTopIcon() {
  return <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="3" y1="3" x2="21" y2="3"/><rect x="7" y="7" width="4" height="6" rx="1"/><rect x="13" y="7" width="4" height="10" rx="1"/></svg>;
}
function AlignMiddleIcon() {
  return <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="3" y1="12" x2="21" y2="12"/><rect x="7" y="5" width="4" height="6" rx="1"/><rect x="13" y="3" width="4" height="10" rx="1"/></svg>;
}
function AlignBottomIcon() {
  return <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="3" y1="21" x2="21" y2="21"/><rect x="7" y="11" width="4" height="6" rx="1"/><rect x="13" y="7" width="4" height="10" rx="1"/></svg>;
}
function DistributeHIcon() {
  return <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="3" y1="3" x2="3" y2="21"/><line x1="21" y1="3" x2="21" y2="21"/><rect x="9" y="7" width="6" height="10" rx="1"/></svg>;
}
function DistributeVIcon() {
  return <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="3" y1="3" x2="21" y2="3"/><line x1="3" y1="21" x2="21" y2="21"/><rect x="7" y="9" width="10" height="6" rx="1"/></svg>;
}

const ACTIONS = [
  { icon: AlignLeftIcon,   action: 'left',        title: 'Align Left Edges' },
  { icon: AlignCenterHIcon,action: 'centerH',     title: 'Center on Vertical Axis' },
  { icon: AlignRightIcon,  action: 'right',       title: 'Align Right Edges' },
  { icon: AlignTopIcon,    action: 'top',         title: 'Align Top Edges' },
  { icon: AlignMiddleIcon, action: 'centerV',     title: 'Center on Horizontal Axis' },
  { icon: AlignBottomIcon, action: 'bottom',      title: 'Align Bottom Edges' },
  { icon: DistributeHIcon, action: 'distributeH', title: 'Distribute Horizontally' },
  { icon: DistributeVIcon, action: 'distributeV', title: 'Distribute Vertically' },
];

export default function AlignmentToolbar({ onAlign, disabled }) {
  return (
    <div>
      <label className="block text-xs text-slate-500 mb-2">Align &amp; Distribute</label>
      <div className="grid grid-cols-4 gap-1">
        {ACTIONS.map(({ icon: Icon, action, title }) => (
          <button key={action} title={title} disabled={disabled} onClick={() => onAlign(action)} className={BTN}>
            <Icon />
          </button>
        ))}
      </div>
    </div>
  );
}
