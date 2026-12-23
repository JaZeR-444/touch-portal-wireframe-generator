# Changelog — TP Zone Builder

All notable changes to this project will be documented in this file.

Format follows [Keep a Changelog](https://keepachangelog.com/en/1.0.0/).

---

## [Unreleased]

### Added (Phase 12 - Complete Card Customization — 100 Styles)
- **100 Styling Parameters** — Whitelisted 100 advanced card specific customization properties inside the layout schema validator.
- **Dynamic Background Fills** — Supports solid colors, linear/radial gradients, frosted glass backdrops, and 6 SVG repeating patterns (diagonal hatch, vertical hatch, dot matrix, honeycomb, perforated plate, waves).
- **Bevels & Asymmetric Corners** — Support for 45-degree flat chamfers/bevels and independent/linked corner rounding sliders (`rxLT`, `rxRT`, `rxLB`, `rxRB`).
- **Advanced Border Engines** — Support for border edge overrides (top, bottom, left, right), offset frames (3px offset), inner bezels, dashed, dotted, double, and stitch line patterns.
- **Neon Glows & Shadows** — Integrated soft ambient shadows, retro hard shadows, neon accent outlines, and wide diffused aura glows. Bypasses calculations during active drag/resize for 60 FPS performance.
- **Accent Bars & Typographic Styling** — Features multi-edge accent bars, segmented status bars, Outfit/JetBrains Mono/Playfair Display font selections, letter spacing, secondary subtitles, and blinking terminal cursors.
- **Visual Enclosures & Technical Stamps** — Custom icon size/color/stroke-width configurations with squircle/circle badges, alongside L-brackets, coordinate labels, crosshairs, and pixel size stamps.
- **High-DPI & Transparent Exports** — Exports layouts at 1x, 2x (High-DPI), or 3x (Ultra-DPI) resolutions with transparent backgrounds and automatic helper overlay isolation.

### Added (Phase 11 - Viewport Navigation, Rulers, Safe Zones & Snapping)
- **Viewport Navigation** — Spacebar + drag panning, middle-click panning, scrollwheel panning, and cursor-centered Ctrl + scroll zooming, with a reset Recenter viewport button.
- **Coordinate Rulers & Markers** — SVG rulers in canvas margins mapping indices (`C1`, `R1`) and pixel markers every 100px (major) and 50px (minor).
- **Device Safe Zones** — Preset simulators for iPad Pro, classic iPads, Stream Decks, and notches/status bars with transparent overlays.
- **Alignment Snapping Guides** — Renders snapping bounds (purple/accent color lines) when dragging/resizing matches edges or centers of other section blocks.

### Added (Phase 10 - 20 UI Design Improvements)
- **UI & Aesthetic Polish** — Darker layout panels, glassmorphism headers, high-contrast states, and layout toolbar improvements.
- **Collapsible Sidebar Accordions** — Segmented the editor settings into collapsible folders (Typography, Background, Borders, Shadows, Accents, Icons, Decorations).

### Added (Phase 9 - Bulk Actions)
- **Canvas Multi-Selection** — Select and edit multiple sections using Shift/Ctrl/Cmd clicking.
- **Bulk Transforms & Nudging** — Clamped group dragging and boundary-clamped arrow key nudging in unison.
- **Bulk Editor UI** — Displays specialized sidebar settings when multiple items are highlighted.
- **Export Safety** — Automatically strips multi-selection highlights before PNG/SVG exports.

### Added (Phase 8 - Template Library and Saved Layouts)
- **Unified Storage Coordinator** — Coordinates persistent layout storage between SQLite OPFS database (high-durability) and browser `localStorage` (backup/fallback) with transparent synchronization.
- **Template Gallery Modal** — A beautiful, interactive glassmorphic overlay for searching, filtering, and organizing layouts.
  - **Dynamic Preview Thumbnails** — Scaled SVG mockups rendered on the fly, avoiding local storage overhead.
  - **Custom Tabs** — Separates built-in Starter Blueprints from Custom Saved Designs.
  - **Actions** — Inline buttons to Load, Save, Rename, Delete, and Duplicate layouts.
- **ZIP Backup Import/Export** — Bundles all custom designs into a single `.zip` file using `jszip`. Validates and restores imported layouts using the JSON schema validator.

### Added (Phase 7 - Touch Portal Usability Polish)
- **Canvas Size Presets** — Fast switching between standard layouts: HD Desktop (1920x1080), iPad/Tablet (1280x800), and Stream Deck XL (800x480).
- **Variable Snap Grid** — Support for 1x, 2x, 4x, and 8x cell density snapping steps.
- **Section Duplication** — Sidebar action and `Ctrl+D` keyboard shortcut to clone sections.
- **Undo / Redo History** — Action tracking with a deep history stack.
- **Live Grid Metrics** — Real-time preview of exact grid cell dimensions in pixels.
- **Keyboard Shortcuts Overlay** — Quick help popup pane toggled via `Ctrl+/`.

### Added (Phase 6 - Export System)
- **SVG Export** — Direct vector XML serialization saved as `touch-portal-wireframe.svg`.
- **PNG Export Polish** — Clean rasterized output saved as `touch-portal-wireframe.png` with selection boundaries stripped automatically.
- **Export Preview Modal** — Modal dialog to review outputs before downloading.

### Added (Phase 5 - Style Presets and Theme Controls)
- **Terminal Green and Midnight Navy Themes** — Added two new high-contrast visual themes for varied aesthetic preferences.
- **Category-based Starter Templates** — Expanded the template library with specialized starters:
  - **Notion OS & Apps Master (15x7)** — Comprehensive workspace management.
  - **Notion Native Power-Triggers (5x4)** — Compact Notion navigation.
  - **Adobe Master (5x4)** — Creative suite tools and timeline layout.
  - **Audio Workstation (15x7)** — Music production mixer and transport layout.
- **Section Persistence** — Theme selection and zoom level are now persisted to `localStorage`, ensuring the editor feels consistent across sessions.
- **Clean PNG Export** — The `exportPNG` process now automatically strips selection indicators (blue borders) before rasterizing, ensuring professional-grade backgrounds.
- **Modular Library Architecture** — Refactored monolithic constants into dedicated library files:
  - `src/lib/themes.js` — Centralized theme definitions.
  - `src/lib/templates.js` — Centralized template library.
  - `src/lib/iconSet.js` — Shared SVG path definitions for section icons.

### Changed (Phase 5)
- Refactored `App.jsx` to use modular imports, significantly reducing file size and improving maintainability.
- Updated `Canvas` and `SectionBlock` to support the new theme system and individual section overrides (fill color, corner radius).

### Added (Phase 4 - Editable Section System)
- **Keyboard Shortcut Support** — Added global listeners for `Delete` and `Backspace` keys to remove the currently selected section.
  - Backspace only triggers if the focus is NOT in an input, textarea, or contentEditable element, preserving normal text editing.
- **Robust Grid Clamping** — Integrated immediate grid-bound validation in `handleUpdateSection`.
  - Sections can no longer be placed or resized outside the configured grid via the sidebar inputs.
  - Decision: Kept the existing `useEffect` clamping as a secondary safety net for global grid size changes (Phase 3 legacy), ensuring all sections snap correctly if `cols`/`rows` are reduced.

### Changed (Phase 4)
- `handleDeleteSection` now explicitly clears `selectedId` if the deleted section was the one selected, preventing UI references to stale IDs.
- Refactored `setSections` calls in `App.jsx` to use the functional updater pattern (`prev => ...`) for better reliability during concurrent state updates.

### Added (Phase 3 - Static Canvas Renderer)
- `src/lib/layoutMath.js` — Extracted canonical grid math calculations (`computeGridMath`, `computeSectionRect`) into a dedicated standalone utility
- `src/components/GridOverlay.jsx` — Component for rendering placement grid lines
- `src/components/SectionBlock.jsx` — Component for rendering a single section zone
- `src/components/Canvas.jsx` — Main canvas component orchestrating the SVG rendering and grid/section placements

### Changed (Phase 3)
- Refactored `src/App.jsx` to utilize modular canvas components instead of a monolithic inline renderer
- `App.jsx` now loads `public/tp-wireframe-layout.json` (Notion Command Center) as its initial default state rather than hardcoding it in `TEMPLATES`

### Added (Phase 2 - Types & Validation)
- `src/types/layout.ts` — TypeScript interfaces for `LayoutConfig`, `Section`, `LayoutMeta`, and `WireframeLayout`
- `src/lib/layoutSchema.js` — Runtime JSON schema validator for imported wireframe layouts, including config values, supported theme IDs, section bounds, duplicate IDs, and hex color validation
- Import validation in `src/App.jsx` to parse and validate uploaded JSON layouts, displaying user-friendly error alerts when validation fails
- Optional imported `meta` preservation during JSON export, without changing the layout format

### Fixed (Migration Audit)
- **Removed 6 unused lucide-react imports** (`Copy`, `MousePointer2`, `Move`, `Monitor`, `Smartphone`, `RefreshCw`, `Palette`) — imported but never referenced in JSX; were dead code from the original prototype
- **Removed Google Fonts `@import` from SVG `<defs>`** — the `@import url(https://fonts.googleapis.com/...)` inside the SVG caused CORS failures when the SVG was serialized to a data URL for PNG export; removed since all SVG text already uses `system-ui, -apple-system, sans-serif`
- **Replaced deprecated `unescape()` in `exportPNG`** — replaced `btoa(unescape(encodeURIComponent(svgData)))` with a `TextEncoder`-based approach (`TextEncoder → Uint8Array → btoa`) which is safe, spec-compliant, and handles all Unicode characters correctly
- **Fixed cross-browser JSON download anchor** in `downloadJson` — the download `<a>` element is now appended to `document.body` before `.click()` and removed afterward (required for Firefox); `URL.revokeObjectURL` is deferred via `setTimeout(100ms)` to prevent revocation before the download starts
- **Added `img.onerror` handler to `exportPNG`** — PNG export now shows a clear error message and console log if SVG rasterization fails, instead of silently doing nothing

### Verified
- `npm run build` — ✅ 1582 modules, 0 errors
- No console errors on page load
- PNG export pipeline tested
- JSON save/load tested
- `public/tp-wireframe-layout.json` passes layout schema validation
- Malformed layout data is rejected with readable validation errors

---

---

## [0.1.0] — 2026-05-17 — Phase 1: Vite Project Setup

### Added
- `package.json` — Vite 6, React 18, react-dom, lucide-react, Tailwind CSS v3, PostCSS, Autoprefixer
- `vite.config.js` — `@vitejs/plugin-react`, dev server on port 5173 with auto-open
- `tailwind.config.js` — content paths covering `./index.html` and `./src/**`
- `postcss.config.js` — Tailwind + Autoprefixer pipeline
- `index.html` — Vite HTML entry with meta description
- `.gitignore` — node_modules, dist, .vite, logs, OS files, editor dirs
- `src/main.jsx` — React 18 `createRoot` entry point
- `src/App.jsx` — Migrated from `app.js` verbatim; zero logic changes
- `src/index.css` — Tailwind directives (`@tailwind base/components/utilities`) + global resets
- `public/tp-wireframe-layout.json` — Seed layout served as static asset at runtime

### Verified
- `npm install` — 133 packages, 0 vulnerabilities
- `npm run build` — ✅ 1581 modules transformed, 0 errors
- `npm run dev` — ✅ serving at http://localhost:5173/
- All 15 Notion Command Center sections confirmed rendering correctly in browser
- PNG export, JSON import/export, zoom controls all functional

---

### Added
- `app.js` — Self-contained React prototype of the wireframe designer
  - SVG canvas renderer with grid lines, section blocks, and margin guides
  - Section editor (title, position, span, accent color)
  - 3 built-in themes: Dark, Notion Light, Blueprint
  - 3 built-in layout templates: Notion Command Center, Blank 15×7, Stream Deck Compact
  - PNG export via HTML Canvas API
  - JSON import and export (`tp-wireframe-layout.json` format)
  - Zoom controls on the canvas viewport
  - Section overflow clamping when grid dimensions change
- `README.md` — Project overview, feature list, Touch Portal context, critical wireframe distinction
- `START_HERE.md` — Developer and AI agent onboarding guide
- `INDEX.md` — Root file map with status indicators and planned folder structure
- `CHANGELOG.md` — This file
- `ROADMAP.md` — Phased development plan (Phase 0–8)
- `PROJECT_CONTEXT.md` — Deep product context, user problem, design principles, constraints
- `DECISIONS.md` — Architectural decision log (ADR-style entries)
- `TODO.md` — Practical task list with Now / Next / Later / Open Questions
- `tp-wireframe-layout.json` — Canonical Notion Command Center seed layout (1920×1080, 15×7, 15 sections)

---

## [0.0.0] — 2026-05-17

### Added
- Project directory initialized: `TouchPortal-WireframeDesigner/`
- Phase 0 documentation scaffold complete

---

*Legend:*
- **Added** — New files, features, or capabilities
- **Changed** — Modifications to existing behavior
- **Deprecated** — Features that will be removed in a future version
- **Removed** — Features or files that were deleted
- **Fixed** — Bug fixes
- **Security** — Vulnerability patches
