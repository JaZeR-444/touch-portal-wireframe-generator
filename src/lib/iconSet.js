/**
 * ICON_SET
 * Maps icon IDs to their Lucide SVG path elements for nested SVG rendering.
 * This avoids needing the full Lucide React components which can be heavy
 * and sometimes tricky to nest inside foreign SVG contexts.
 */
export const ICON_SET = {
  camera: { 
    label: 'Camera', 
    els: [
      ['path', { d: 'M14.5 4h-5L7 7H4a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V9a2 2 0 0 0-2-2h-3l-2.5-3z' }],
      ['circle', { cx: '12', cy: '13', r: '3' }]
    ] 
  },
  video: { 
    label: 'Video', 
    els: [
      ['path', { d: 'm22 8-6 4 6 4V8Z' }],
      ['rect', { x: '2', y: '6', width: '14', height: '12', rx: '2', ry: '2' }]
    ] 
  },
  music: { 
    label: 'Music', 
    els: [
      ['path', { d: 'M9 18V5l12-2v13' }],
      ['circle', { cx: '6', cy: '18', r: '3' }],
      ['circle', { cx: '18', cy: '16', r: '3' }]
    ] 
  },
  layers: { 
    label: 'Layers', 
    els: [
      ['path', { d: 'm12.83 2.18a2 2 0 0 0-1.66 0L2.6 6.08a1 1 0 0 0 0 1.83l8.58 3.91a2 2 0 0 0 1.66 0l8.58-3.9a1 1 0 0 0 0-1.83Z' }],
      ['path', { d: 'm22 17.65-9.17 4.16a2 2 0 0 1-1.66 0L2 17.65' }],
      ['path', { d: 'm22 12.65-9.17 4.16a2 2 0 0 1-1.66 0L2 12.65' }]
    ] 
  },
  terminal: { 
    label: 'Terminal', 
    els: [
      ['polyline', { points: '4 17 10 11 4 5' }],
      ['line', { x1: '12', x2: '20', y1: '19', y2: '19' }]
    ] 
  },
  cpu: { 
    label: 'System', 
    els: [
      ['rect', { x: '4', y: '4', width: '16', height: '16', rx: '2' }],
      ['rect', { x: '9', y: '9', width: '6', height: '6' }],
      ['path', { d: 'M15 2v2' }],
      ['path', { d: 'M15 20v2' }],
      ['path', { d: 'M2 15h2' }],
      ['path', { d: 'M2 9h2' }],
      ['path', { d: 'M20 15h2' }],
      ['path', { d: 'M20 9h2' }],
      ['path', { d: 'M9 2v2' }],
      ['path', { d: 'M9 20v2' }]
    ] 
  },
  mail: { 
    label: 'Mail', 
    els: [
      ['rect', { x: '2', y: '4', width: '20', height: '16', rx: '2' }],
      ['path', { d: 'm22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7' }]
    ] 
  },
  calendar: { 
    label: 'Calendar', 
    els: [
      ['rect', { x: '3', y: '4', width: '18', height: '18', rx: '2', ry: '2' }],
      ['line', { x1: '16', x2: '16', y1: '2', y2: '6' }],
      ['line', { x1: '8', x2: '8', y1: '2', y2: '6' }],
      ['line', { x1: '3', x2: '21', y1: '10', y2: '10' }]
    ] 
  },
  search: { 
    label: 'Search', 
    els: [
      ['circle', { cx: '11', cy: '11', r: '8' }],
      ['line', { x1: '21', x2: '16.65', y1: '21', y2: '16.65' }]
    ] 
  },
  settings: { 
    label: 'Settings', 
    els: [
      ['path', { d: 'M12.22 2h-.44a2 2 0 0 0-2 2v.18a2 2 0 0 1-1 1.73l-.43.25a2 2 0 0 1-2 0l-.15-.08a2 2 0 0 0-2.73.73l-.22.38a2 2 0 0 0 .73 2.73l.15.1a2 2 0 0 1 1 1.72v.51a2 2 0 0 1-1 1.74l-.15.09a2 2 0 0 0-.73 2.73l.22.38a2 2 0 0 0 2.73.73l.15-.08a2 2 0 0 1 2 0l.43.25a2 2 0 0 1 1 1.73V20a2 2 0 0 0 2 2h.44a2 2 0 0 0 2-2v-.18a2 2 0 0 1 1-1.73l.43-.25a2 2 0 0 1 2 0l.15.08a2 2 0 0 0 2.73-.73l.22-.39a2 2 0 0 0-.73-2.73l-.15-.08a2 2 0 0 1-1-1.74v-.5a2 2 0 0 1 1-1.74l.15-.09a2 2 0 0 0 .73-2.73l-.22-.38a2 2 0 0 0-2.73-.73l-.15.08a2 2 0 0 1-2 0l-.43-.25a2 2 0 0 1-1-1.73V4a2 2 0 0 0-2-2z' }],
      ['circle', { cx: '12', cy: '12', r: '3' }]
    ] 
  },
  zap: { 
    label: 'Power', 
    els: [
      ['polygon', { points: '13 2 3 14 12 14 11 22 21 10 12 10 13 2' }]
    ] 
  },
  pen: { 
    label: 'Tools', 
    els: [
      ['path', { d: 'm12 19 7-7 3 3-7 7-3-3z' }],
      ['path', { d: 'm18 13-1.5-7.5L2 2l3.5 14.5L13 18l5-5z' }],
      ['path', { d: 'm2 2 20 20' }]
    ] 
  },
  database: { 
    label: 'Data', 
    els: [
      ['ellipse', { cx: '12', cy: '5', rx: '9', ry: '3' }],
      ['path', { d: 'M3 5V19A9 3 0 0 0 21 19V5' }],
      ['path', { d: 'M3 12A9 3 0 0 0 21 12' }]
    ] 
  },
  box: { 
    label: '3D/VFX', 
    els: [
      ['path', { d: 'M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z' }],
      ['polyline', { points: '3.29 7 12 12 20.71 7' }],
      ['line', { x1: '12', x2: '12', y1: '22', y2: '12' }]
    ] 
  },
  globe: { 
    label: 'Web', 
    els: [
      ['circle', { cx: '12', cy: '12', r: '10' }],
      ['line', { x1: '2', x2: '22', y1: '12', y2: '12' }],
      ['path', { d: 'M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z' }]
    ] 
  },
  image: { 
    label: 'Image', 
    els: [
      ['rect', { x: '3', y: '3', width: '18', height: '18', rx: '2', ry: '2' }],
      ['circle', { cx: '8.5', cy: '8.5', r: '1.5' }],
      ['polyline', { points: '21 15 16 10 5 21' }]
    ] 
  }
};

