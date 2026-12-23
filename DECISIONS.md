# Decisions — TP Zone Builder

> This is the architectural decision log. Every significant technical or product choice is recorded here with context and rationale. Before proposing a change that contradicts any entry below, you must explicitly flag the conflict and propose an update to this file.

---

## Decision Format

```
### ADR-NNN: Title
Date: YYYY-MM-DD
Status: Accepted | Superseded by ADR-XXX | Deprecated
Context: Why this decision was needed
Decision: What was decided
Rationale: Why this option was chosen over alternatives
Consequences: What this means going forward
```

---

### ADR-001: JSON as the Portable Layout Format
**Date:** 2026-05-17
**Status:** Accepted

**Context:**
The wireframe layout needs to be saveable, loadable, shareable, and versionable. Several storage options exist (localStorage blob, binary format, CSV, custom DSL).

**Decision:**
Use human-readable JSON as the single canonical layout format for export, import, and seed data.

**Rationale:**
- Human-readable: a developer can inspect and understand the layout without running the app
- Universally parseable: no custom parser needed
- Git-friendly: diff-able and version-controllable
- Already implemented in `app.js` and proven to work

**Consequences:**
- All layout operations must serialize to and from this JSON schema
- The schema must be documented and versioned (see `src/lib/layoutSchema.js` in Phase 2)
- Breaking schema changes require a migration strategy

---

### ADR-002: Grid-Based Positioning System
**Date:** 2026-05-17
**Status:** Accepted

**Context:**
Sections need to be positioned on the canvas. Options include: absolute pixel coordinates, percentage-based positioning, CSS grid, or a column/row grid system.

**Decision:**
Use an integer column/row grid system where each section declares its `col`, `row`, `colSpan`, and `rowSpan`. Pixel coordinates are computed at render time from the grid configuration.

**Rationale:**
- Matches Touch Portal's own button grid model (buttons snap to fixed grid positions)
- Makes the JSON layout portable across different canvas sizes (change canvas width, grid reflows)
- Eliminates pixel-level alignment bugs (all positions are derived from the same formula)
- Simple to validate (out-of-bounds is easy to detect)

**Consequences:**
- All sections must align to the grid — no free-form pixel positioning
- The grid formula in `PROJECT_CONTEXT.md` is canonical; do not change without updating this log
- Section overlaps are allowed by the data model; overlaps are a user error, not a schema error

---

### ADR-003: Sections Are Always Empty Containers
**Date:** 2026-05-17
**Status:** Accepted

**Context:**
The app could display placeholder content inside sections (example tasks, example buttons, example events) to make the wireframe look more "realistic."

**Decision:**
Section interiors are always blank. The only interior element is an optional faint dashed placement guide rectangle. No text content, no icons, no fake data lives inside sections.

**Rationale:**
- This tool creates planning wireframes, not mock dashboards
- Fake content would mislead users into thinking this represents real data
- Fake content clutters the exported PNG, making it a worse background image
- Empty sections are cleaner, more honest, and more useful for Touch Portal layout planning

**Consequences:**
- No "example button" previews inside sections
- No fake task lists, calendar entries, project names, or database rows
- Section icons (Phase 6+) must be optional, simple, and symbolic — not content

---

### ADR-004: SVG for Canvas Rendering
**Date:** 2026-05-17
**Status:** Accepted

**Context:**
The canvas could be rendered using: HTML Canvas API, CSS + DOM, SVG, or WebGL.

**Decision:**
Use inline React SVG for the canvas renderer. The SVG element is also the source for both the editor display and the PNG/SVG export.

**Rationale:**
- SVG is resolution-independent — renders at full 1920×1080 regardless of screen zoom
- SVG serializes cleanly for SVG export (XMLSerializer)
- SVG can be rasterized to Canvas API for PNG export without quality loss
- Already implemented and proven in `app.js`
- No external canvas library dependency

**Consequences:**
- The canvas renderer must produce valid SVG at all times
- Fonts in exported SVGs must be system fonts or embedded (no Google Fonts in exports)
- Complex animations on the canvas are discouraged (SVG animation is not needed for wireframes)

---

### ADR-005: PNG Export via HTML Canvas API
**Date:** 2026-05-17
**Status:** Accepted

**Context:**
PNG export needs to produce a full-resolution rasterized image from the SVG canvas.

**Decision:**
Use the HTML Canvas API to rasterize the SVG: serialize the SVG via `XMLSerializer`, load it as an `Image`, draw to a `<canvas>` at full resolution, and export via `canvas.toDataURL("image/png")`.

**Rationale:**
- Browser-native; no server or external library required
- Already implemented and working in `app.js`
- Produces full-resolution output at the declared canvas size (e.g. 1920×1080)

**Consequences:**
- Export must strip selection indicators before rasterizing
- Background fill must be explicitly drawn before the SVG (some browsers don't fill transparent SVG backgrounds on canvas)
- The export function in Phase 6 must be carefully tested for pixel accuracy

---

### ADR-006: Build System — Vite (Phase 1)
**Date:** 2026-05-17
**Status:** Accepted

**Context:**
`app.js` is a self-contained prototype with no build system. A build system is needed to run the app locally with a dev server, handle JSX, and bundle for distribution.

**Decision:**
Use Vite as the build system for Phase 1 project setup.

**Rationale:**
- Fast HMR (hot module replacement) for rapid iteration
- First-class React/JSX support via `@vitejs/plugin-react`
- Minimal config compared to Webpack or CRA
- Industry standard for new React projects in 2025–2026

**Consequences:**
- `package.json`, `vite.config.js`, and `index.html` are required (Phase 1)
- `app.js` will be renamed/migrated to `src/App.jsx`
- Dev server runs on `npm run dev`

---

### ADR-007: No External Drag-and-Drop Library Until Phase 4
**Date:** 2026-05-17
**Status:** Accepted

**Context:**
Drag-and-drop section repositioning is a desirable feature, but introduces complexity and library dependencies.

**Decision:**
Do not implement drag-and-drop until Phase 4. Use sidebar number inputs for position editing in Phases 1–3.

**Rationale:**
- Avoids premature complexity in the rendering pipeline
- Ensures the static canvas renderer is correct before adding interaction complexity
- The current `app.js` prototype already uses sidebar inputs and they work correctly

**Consequences:**
- Users in Phases 1–3 edit section positions via sidebar inputs only
- No `react-dnd`, `@dnd-kit`, or similar libraries until Phase 4

---

### ADR-008: Export-First Design Philosophy
**Date:** 2026-05-17
**Status:** Accepted

**Context:**
There is a tension between editor features (nice-to-have UX) and export quality (the actual deliverable).

**Decision:**
When a trade-off must be made between editor UX and export quality, always prioritize export quality. The exported PNG is the product; the editor is the tool.

**Rationale:**
- The primary value delivered to the user is the exported PNG background
- A beautiful editor that exports a blurry or incorrect PNG is useless
- A simple editor that exports a pixel-perfect PNG achieves the core job

**Consequences:**
- Export function must be tested before any new editor feature is considered done
- Editor-only visual affordances (selection outlines, hover states) must be suppressed on export
- Performance of the export pipeline is higher priority than editor render performance

---

*Last updated: 2026-05-17 · Phase 0 — Documentation Scaffold*
