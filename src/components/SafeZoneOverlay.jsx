import React from 'react';

export const DEVICE_PRESETS = {
  none: {
    name: 'No Safe Zones',
    statusBarRatio: 0,
    homeBarRatio: 0,
    cornerRadius: 0,
  },
  ipad_modern: {
    name: 'Modern iPad (Notch/Rounded)',
    statusBarRatio: 0.024, // status bar height ratio
    homeBarRatio: 0.02,    // home indicator ratio
    cornerRadius: 24,      // px corner radius clip
  },
  ipad_classic: {
    name: 'Classic iPad (Thick Bezel/Square)',
    statusBarRatio: 0.018,
    homeBarRatio: 0,
    cornerRadius: 8,
  },
  phone_tall: {
    name: 'Modern Smartphone (Notch/Rounded)',
    statusBarRatio: 0.05,
    homeBarRatio: 0.04,
    cornerRadius: 38,
  },
  stream_deck_xl: {
    name: 'Stream Deck Mobile (Standard)',
    statusBarRatio: 0,
    homeBarRatio: 0,
    cornerRadius: 0,
  }
};

export default function SafeZoneOverlay({ config, deviceKey = 'none', theme }) {
  const device = DEVICE_PRESETS[deviceKey] || DEVICE_PRESETS.none;
  if (deviceKey === 'none') return null;

  const { width, height } = config;
  const safeTop = Math.round(height * device.statusBarRatio);
  const safeBottom = Math.round(height * device.homeBarRatio);
  const radius = device.cornerRadius;

  const overlayStroke = 'rgba(239, 68, 68, 0.4)';
  const overlayFill = 'rgba(239, 68, 68, 0.06)';
  const fontColor = 'rgba(239, 68, 68, 0.65)';

  // Build corner clipping paths or visual corner indicators if cornerRadius > 0
  const cornerClips = [];
  if (radius > 0) {
    // Top-Left corner mask indicator
    cornerClips.push(
      <path
        key="cl-tl"
        d={`M 0,${radius} A ${radius},${radius} 0 0,1 ${radius},0 L 0,0 Z`}
        fill="rgba(0, 0, 0, 0.55)"
        stroke={overlayStroke}
        strokeWidth={1}
      />
    );
    // Top-Right corner mask indicator
    cornerClips.push(
      <path
        key="cl-tr"
        d={`M ${width - radius},0 A ${radius},${radius} 0 0,1 ${width},${radius} L ${width},0 Z`}
        fill="rgba(0, 0, 0, 0.55)"
        stroke={overlayStroke}
        strokeWidth={1}
      />
    );
    // Bottom-Left corner mask indicator
    cornerClips.push(
      <path
        key="cl-bl"
        d={`M 0,${height - radius} A ${radius},${radius} 0 0,0 ${radius},${height} L 0,${height} Z`}
        fill="rgba(0, 0, 0, 0.55)"
        stroke={overlayStroke}
        strokeWidth={1}
      />
    );
    // Bottom-Right corner mask indicator
    cornerClips.push(
      <path
        key="cl-br"
        d={`M ${width - radius},${height} A ${radius},${radius} 0 0,0 ${width},${height - radius} L ${width},${height} Z`}
        fill="rgba(0, 0, 0, 0.55)"
        stroke={overlayStroke}
        strokeWidth={1}
      />
    );
  }

  return (
    <g style={{ pointerEvents: 'none' }} className="animate-fade-in">
      {/* Top status bar boundary */}
      {safeTop > 0 && (
        <g>
          <rect
            x={0} y={0} width={width} height={safeTop}
            fill={overlayFill}
            stroke={overlayStroke}
            strokeWidth={1}
            strokeDasharray="2 4"
          />
          <text
            x={width / 2} y={safeTop / 2 + 3}
            fill={fontColor}
            fontSize={9}
            fontWeight="700"
            fontFamily="'Outfit', sans-serif"
            textAnchor="middle"
            letterSpacing={0.5}
          >
            ⚠️ TOP SAFE ZONE (STATUS BAR / NOTCH)
          </text>
        </g>
      )}

      {/* Bottom home indicator boundary */}
      {safeBottom > 0 && (
        <g>
          <rect
            x={0} y={height - safeBottom} width={width} height={safeBottom}
            fill={overlayFill}
            stroke={overlayStroke}
            strokeWidth={1}
            strokeDasharray="2 4"
          />
          <text
            x={width / 2} y={height - safeBottom / 2 + 3}
            fill={fontColor}
            fontSize={9}
            fontWeight="700"
            fontFamily="'Outfit', sans-serif"
            textAnchor="middle"
            letterSpacing={0.5}
          >
            ⚠️ BOTTOM SAFE ZONE (HOME INDICATOR)
          </text>
          
          {/* Simulated thin iPad home bar indicator */}
          <rect
            x={width / 2 - 60} y={height - 8} width={120} height={4}
            fill="rgba(255, 255, 255, 0.25)"
            rx={2}
          />
        </g>
      )}

      {/* Corner rounding overlays */}
      {cornerClips}

      {/* Outer bounding warning box */}
      <rect
        x={2} y={2} width={width - 4} height={height - 4}
        fill="none"
        stroke={overlayStroke}
        strokeWidth={1}
        strokeDasharray="4 8"
        rx={radius}
      />
    </g>
  );
}
