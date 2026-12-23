# Roadmap — TP Zone Builder

> This roadmap is phased deliberately. **Do not skip phases.** Each phase depends on clean completion of the one before it. Phases are small by design to ensure clean change history and clear rollback points.

---

## Phase 0 — Root Documentation Scaffold
**Status: ✅ Complete**

Set up the project's documentation foundation before writing any production code.

- [x] `README.md` — Project overview
- [x] `START_HERE.md` — Developer onboarding
- [x] `INDEX.md` — File map
- [x] `CHANGELOG.md` — Change history
- [x] `ROADMAP.md` — This file
- [x] `PROJECT_CONTEXT.md` — Product context and constraints
- [x] `DECISIONS.md` — Architectural decision log
- [x] `TODO.md` — Task tracker
- [x] `tp-wireframe-layout.json` — Canonical seed layout file

---

## Phase 1 — Project Setup and Dependency Installation
**Status: ✅ Complete**

Convert the `app.js` prototype into a proper local Vite + React project.

- [x] Initialize Vite project (manual scaffold — directory had existing files)
- [x] Install dependencies: `react`, `react-dom`, `lucide-react`, `tailwindcss`, `postcss`, `autoprefixer`
- [x] Create `index.html` entry point
- [x] Move `app.js` logic into `src/App.jsx` (zero logic changes)
- [x] Confirm `npm run dev` starts successfully — ✅ http://localhost:5173/
- [x] Move `tp-wireframe-layout.json` into `public/`
- [x] Add `.gitignore` (user expanded with comprehensive rules)
- [x] Initialize git repository — first commit `024c035`, audit commit `6d02408`

**Exit criteria met:** `npm run dev` opens the working designer in a browser. `npm run build` passes (1581 modules, 0 errors). All 15 Notion Command Center sections confirmed rendering.

---

## Phase 2 — Type Definitions and Layout Schema Validation
**Status: ✅ Complete**

Add TypeScript types and a JSON schema validator so the layout format is documented and enforced.

- [x] Create `src/types/layout.ts` with `LayoutConfig`, `Section`, and `WireframeLayout` types
- [x] Create `src/lib/layoutSchema.js` with a schema validator
- [x] Validate imported JSON files against schema before loading
- [x] Add meaningful error messages for invalid JSON imports

**Exit criteria:** Importing a malformed JSON file shows a clear error. Valid files load correctly.

---

## Phase 3 — Static Canvas Renderer from JSON
**Status: ✅ Complete**

Ensure the canvas renders exactly what the JSON file describes — pixel-perfect, no state bugs.

- [x] Refactor `app.js` SVG renderer into `src/components/Canvas.jsx`
- [x] Refactor grid rendering into `src/components/GridOverlay.jsx`
- [x] Refactor section block into `src/components/SectionBlock.jsx`
- [x] Load `tp-wireframe-layout.json` on startup as initial state
- [x] Confirm all 15 Notion Command Center sections render correctly
- [x] Confirm grid lines, margins, and gaps match JSON config values

**Exit criteria:** Loading `tp-wireframe-layout.json` produces a pixel-accurate canvas render.

---

## Phase 4 — Editable Section System
**Status: ✅ Complete**

Make sections fully editable via the UI sidebar.

- [x] Click-to-select a section on the canvas
- [x] Edit section title inline
- [x] Edit section grid position (col, row, colSpan, rowSpan) via sidebar
- [x] Edit section accent color via sidebar
- [x] Add new section with sane defaults
- [x] Delete a section
- [x] Validate section bounds (no overflow past grid edges)
- [x] Keyboard shortcut: Delete/Backspace keys remove selected section

**Exit criteria met:** All 15 sections of the seed layout can be renamed, repositioned, and recolored without bugs. Keyboard shortcuts and grid clamping are fully functional.

---

## Phase 5 — Style Presets and Theme Controls
**Status: ✅ Complete**

Add full theme control and style presets.

- [x] Separate `THEMES` into `src/lib/themes.js`
- [x] Dark theme (existing)
- [x] Notion Light theme (existing)
- [x] Blueprint theme (existing)
- [x] Add new themes: Terminal Green and Midnight Navy
- [x] Allow custom background color override (Canvas BG control)
- [x] Allow custom accent color override
- [x] Persist theme and zoom preference to localStorage

**Exit criteria:** All themes render correctly and persist between page reloads.

---

## Phase 6 — Export System (PNG, SVG, JSON)
**Status: ✅ Complete**

Complete, reliable export pipeline with pre-download verification.

- [x] **PNG Export** — Full-resolution canvas (1920×1080) via HTML Canvas API
  - [x] Strip selection indicators automatically before export
  - [x] Export clean background only (no editor chrome)
  - [x] Save as `touch-portal-wireframe.png`
- [x] **SVG Export** — Direct vector XML serialization
  - [x] Clean SVG file via XMLSerializer
  - [x] Save as `touch-portal-wireframe.svg`
- [x] **JSON Export** — Full layout state as `tp-wireframe-layout.json`
  - [x] Preserve and update metadata (version, updatedAt, sectionCount)
- [x] **JSON Import** — Load and validate any exported JSON file
- [x] **Export Preview Modal** — Review the clean output before downloading

**Exit criteria met:** PNG exports are pixel-perfect and clean. SVG exports provide a high-quality vector source. JSON exports preserve all layout data and metadata.

---

## Phase 7 — Touch Portal Usability Polish
**Status: ✅ Complete**

Make the tool genuinely useful for daily Touch Portal layout planning.

- [x] **Canvas Size Presets**: 1920×1080 (HD), 1280×800 (Tablet), 800×480 (Stream Deck)
- [x] **Snap Grid enhancements**: Variable snap steps (1x, 2x, 4x, 8x cell density)
- [x] **Section Duplication**: Quickly clone sections via Sidebar or `Ctrl+D`
- [x] **Undo / Redo History**: Discrete action tracking with deep history stack
- [x] **Live Grid Metrics**: Real-time pixel dimensions preview per cell
- [x] **Keyboard Shortcuts Panel**: Toggleable help overlay via `Ctrl+/`

**Exit criteria met:** A non-technical user can design a full Touch Portal layout from scratch in under 10 minutes using standard presets and efficient shortcuts.

---

## Phase 8 — Template Library and Saved Layouts
**Status: ✅ Complete**

Persistent layout management and gallery system.

- [x] Save layout to localStorage with a name
- [x] Load saved layouts from localStorage
- [x] Delete saved layouts
- [x] Duplicate layout with a new name
- [x] Template gallery UI (grid of layout previews)
- [x] Built-in templates:
  - [x] Notion Command Center (15×7)
  - [x] Stream Deck Compact (5×3)
  - [x] Notion Native Power-Triggers (5x4)
  - [x] Notion OS & Apps Master (15x7)
  - [x] Adobe Master (5x4)
  - [x] Audio Workstation (15x7)
  - [x] Blank Grid (custom)
- [x] Export all saved layouts as a ZIP bundle
- [x] Import a ZIP bundle of layouts

**Exit criteria:** User can maintain a personal library of saved wireframe layouts between sessions.

---

## Phase 9 — Bulk Actions
**Status: ✅ Complete**

Support selecting and modifying multiple sections concurrently.

- [x] Multi-selection on canvas & sidebar using `Shift`/`Ctrl`/`Cmd` key modifiers
- [x] Bulk dragging and snap-clamping so no item exits the canvas bounds
- [x] Bulk keyboard shortcuts (`Delete`/`Backspace` with confirmation, `Ctrl+D` duplication)
- [x] Boundary-clamped keyboard nudging (Arrow keys shift selection in unison)
- [x] Sidebar transitions to Bulk Editor UI when `selectedIds.length > 1`
- [x] Bulk styling overrides (accent/fill colors, corner radius, scrim opacity)
- [x] Canvas export safety (selection borders hidden before rendering raster/vector output)

**Exit criteria:** Selecting multiple sections allows group moving, nudging, style overrides, duplication, and deletions safely without layout breakage or grid escapes.

---

## Phase 10 — UI Design Improvements
**Status: ✅ Complete**

Polish the overall developer workspace interface with streamlined menus, responsive elements, and visual consistency.

- [x] Streamline workspace chrome and toolbar actions
- [x] Add high-contrast interactive state selections
- [x] Implement accordion collapsing containers for card property editors
- [x] Polish layout components and UI layouts for cleaner presentation

**Exit criteria:** A visually premium and responsive design system that structures all control properties cleanly.

---

## Phase 11 — Viewport Navigation & Canvas Overlays
**Status: ✅ Complete**

Enable full viewport panning and zooming alongside margin rulers, device safe zones, and snapping guidelines.

- [x] Panning via `Spacebar + Drag` and middle mouse clicks
- [x] Dynamic cursor-focused zooming with `Ctrl + scrollwheel`
- [x] SVG margin coordinate rulers mapping column/row indices and pixel ticks
- [x] Device Safe Zone presets (iPad Pro/Mini, classic tablets, Stream Decks)
- [x] Grid-aligned snapping guidelines showing edge and center alignment bounds during transforms

**Exit criteria:** High-fidelity editor workspace that supports zoom/pan navigation and shows precise layout/measurement markers.

---

## Phase 12 — Complete Card Customization (100 Styles)
**Status: ✅ Complete**

Provide a robust styling engine implementing all 100 card-specific customizations for backgrounds, borders, elevation, typography, and annotations.

- [x] Support 100 style properties in layout schema validation rules
- [x] Add dynamic background fills (vertical, horizontal, diagonal, radial gradients)
- [x] Add frosted glassmorphism overlays and SVG patterns (hatching, dots, honeycomb)
- [x] Implement beveled/chamfered corners and independent asymmetric corner rounding
- [x] Support border edge overrides (top/bottom/left/right), dashed/stitch border styles, and offset frames
- [x] Create shadow modes for soft drop shadows, hard comic shadows, neon glows, and wide diffused auras
- [x] Set up accent bars with custom edge placements, thickness, and rounded cap styles
- [x] Bundle google fonts (Outfit, JetBrains Mono, Playfair Display) with letter spacing and subtitle options
- [x] Wrap icons in customizable badges with custom alignments and stroke weights
- [x] Print low-opacity technical annotations (corner ticks, coordinates, card scale dimensions)
- [x] Implement high-resolution upscaling (1x, 2x, 3x) and transparent canvas background PNG/SVG exports

**Exit criteria:** Exported PNG backgrounds render card details, shadows, gradients, and custom borders at up to 3x resolution with clean transparent canvas overlays while hiding guidelines.

---

## Status Key

| Symbol | Meaning |
|---|---|
| ✅ Complete | Phase is done |
| 🔄 In Progress | Currently being worked on |
| 📋 Planned | Approved, not started |
| 🔮 Future | Aspirational, not yet committed |
| ❌ Dropped | Decided not to do |

---

*Last updated: 2026-05-22 · Phase 12 — Complete Card Customization (100 Styles) Complete*
