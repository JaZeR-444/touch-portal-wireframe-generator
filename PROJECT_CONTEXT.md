# Project Context — TP Zone Builder

> This document defines the product's purpose, constraints, and design principles. It is the authoritative reference for "why" decisions are made. When in doubt about scope or direction, refer here first.

---

## The User Problem

Touch Portal users who build complex macro pages face a painful layout planning problem:

**You cannot see your full layout structure while building it.**

Touch Portal's editor shows you one button at a time. It doesn't give you a bird's-eye view of your entire page's spatial organization. Users who want structured, organized, multi-section layouts — e.g. a "Notion-style command center" with dedicated zones for Tasks, Capture, Projects, Meetings, and Search — have no way to plan that structure visually before committing.

The common workarounds are:
- Sketching on paper or in Figma/Notion before building
- Guessing at column/row counts and discovering problems after hours of button placement
- Rebuilding layouts repeatedly when the spacing doesn't work out

**This tool eliminates that problem** by letting you design the full background layout first, export it as a PNG, use that PNG as the page background in Touch Portal, and then place buttons precisely on top of the pre-planned grid.

---

## Why Touch Portal Background Wireframes Are Useful

1. **Visual Planning Before Commitment** — You see the full 1920×1080 canvas at a glance before touching Touch Portal.
2. **Grid Accuracy** — Cell dimensions, gaps, and margins are computed from real numbers, ensuring button positions align exactly.
3. **Section Identity** — Named section zones (e.g. "AI Tools", "Meetings") give each button group a visual identity before buttons exist.
4. **Rapid Iteration** — Changing a wireframe layout takes seconds. Moving 40 buttons in Touch Portal takes an hour.
5. **Documentation** — The exported JSON layout file is a permanent record of your intended page structure.

---

## How the Layout JSON Should Be Interpreted

The layout JSON has two parts:

### `config` — Canvas and grid settings

```
width, height     → Total canvas pixel dimensions (Touch Portal page size)
cols, rows        → Number of grid columns and rows
margin            → Outer padding (px) between canvas edge and grid
gap               → Spacing (px) between individual cells
themeId           → Visual theme identifier ("dark", "light", "blueprint")
showGridLines     → Whether individual cell outlines render
```

### `sections[]` — Named layout zones

```
id        → Unique string identifier
title     → Human-readable section name (e.g. "Capture Inbox")
col       → Zero-indexed starting column
row       → Zero-indexed starting row
colSpan   → How many columns this section occupies
rowSpan   → How many rows this section occupies
color     → CSS hex color for the accent bar (top edge of the section)
```

**Pixel computation:** Given a section at `col=3, row=0, colSpan=4, rowSpan=2`:

```
x = margin + col × (cellWidth + gap)
y = margin + row × (cellHeight + gap)
w = colSpan × cellWidth + (colSpan - 1) × gap
h = rowSpan × cellHeight + (rowSpan - 1) × gap
```

where `cellWidth = (canvasWidth - 2×margin - gap×(cols-1)) / cols`

This formula is the canonical math for the layout engine. Do not deviate from it without documenting the decision.

---

## Design Principles

### 1. Export-First Design
Every design decision should optimize for the quality of the exported PNG/SVG. The editor chrome (sidebars, toolbars) is secondary. The canvas output is primary.

### 2. Empty-by-Default
Sections are always empty containers. The interior of every section is intentionally blank except for a faint dashed placement guide. **No content lives inside sections.**

### 3. Structural Clarity over Decoration
The wireframe should communicate structure, not aesthetics. Section borders, grid lines, margin guides, and accent colors exist to communicate spatial organization — not to decorate.

### 4. Fidelity to Touch Portal Reality
Canvas dimensions, section positions, and grid counts must reflect what is actually possible in Touch Portal. Do not invent fake canvas sizes. Use real Touch Portal page dimensions as presets.

### 5. JSON Portability
The layout format must be human-readable and versionable. A developer should be able to read the JSON and understand the layout without running the app.

### 6. Slow and Deliberate Development
This project is built in phases deliberately. Rushing features leads to schema debt, broken exports, and layout calculation bugs. Each phase must reach its exit criteria before the next begins.

---

## Export Principles

- **PNG exports must be pixel-perfect** at the declared canvas resolution
- **PNG exports must be clean** — no selection highlights, no editor UI, no scrollbars
- **SVG exports must be self-contained** — no external font dependencies (use system fonts)
- **JSON exports must be valid** against the layout schema
- **Exported files must be immediately usable** in Touch Portal without modification

---

## Constraints

| Constraint | Reason |
|---|---|
| No server-side processing | This is a pure local browser app |
| No database | Layout data is stored in JSON files and localStorage only |
| No user accounts | Single-user personal productivity tool |
| Canvas rendering via SVG | Better export quality than DOM; easier to serialize |
| No Touch Portal API integration | Touch Portal does not expose a layout API |
| Export PNG via Canvas API | Browser-native; no server needed |

---

## Non-Goals

These are things this tool will **never** do, by deliberate product decision:

- ❌ Create functional Touch Portal buttons, macros, or actions
- ❌ Generate Touch Portal `.tpz` page files (Touch Portal's native format)
- ❌ Render fake dashboard content, task lists, calendar events, or database rows
- ❌ Simulate Touch Portal's runtime behavior
- ❌ Replace Touch Portal's native editor
- ❌ Connect to Notion, Obsidian, or any external data source
- ❌ Generate AI-suggested layouts (future maybe, but not in scope)
- ❌ Share layouts via URL or cloud

---

## Quality Bar

A feature is complete when:

1. The canvas renders correctly for the canonical seed layout (`tp-wireframe-layout.json`)
2. The exported PNG is clean, pixel-accurate, and immediately usable as a Touch Portal background
3. The exported JSON round-trips correctly (export → import → same canvas)
4. No fake content appears anywhere in the output
5. The feature is documented in `CHANGELOG.md`
6. The task is marked done in `TODO.md`

---

*Last updated: 2026-05-17 · Phase 0 — Documentation Scaffold*
