# START HERE — TP Zone Builder

> **Read this file at the beginning of every new development session.**

---

## What This Project Is

A browser-based web application for designing, customizing, and exporting **empty grid-based wireframe background images** compatible with Touch Portal.

The user designs layouts visually (sections, colors, grids), then exports a PNG.
That PNG becomes a Touch Portal page background. Real buttons are placed on top afterward in Touch Portal itself.

**This is a background planning tool — not a dashboard, not a button creator, not a macro tool.**

---

## The Current State of the Codebase

| File | Status | Notes |
|---|---|---|
| `app.js` | ✅ Exists | Original prototype — preserved as reference |
| `src/App.jsx` | ✅ Exists | Migrated from `app.js`; migration audit fixes applied |
| `src/main.jsx` | ✅ Exists | React 18 `createRoot` entry point |
| `src/index.css` | ✅ Exists | Tailwind CSS directives + global resets |
| `public/tp-wireframe-layout.json` | ✅ Exists | Seed layout served as static asset |
| `tp-wireframe-layout.json` | ✅ Exists | Root canonical seed layout (source of truth) |
| `package.json` | ✅ Exists | Vite 6, React 18, Tailwind v3, lucide-react |
| `vite.config.js` | ✅ Exists | `@vitejs/plugin-react`, port 5173 |
| `tailwind.config.js` | ✅ Exists | Content paths for `src/` |
| `postcss.config.js` | ✅ Exists | Tailwind + Autoprefixer pipeline |
| `index.html` | ✅ Exists | Vite HTML entry point |
| `.gitignore` | ✅ Exists | Comprehensive rules (user-expanded) |
| `README.md` | ✅ Exists | Project overview |
| `START_HERE.md` | ✅ Exists | This file |
| `INDEX.md` | ✅ Exists | File map |
| `CHANGELOG.md` | ✅ Exists | Change log |
| `ROADMAP.md` | ✅ Exists | Phased plan — Phase 1 marked complete |
| `PROJECT_CONTEXT.md` | ✅ Exists | Deep product context |
| `DECISIONS.md` | ✅ Exists | Architectural decisions |
| `TODO.md` | ✅ Exists | Task list |

---

## What to Inspect First

1. **`app.js`** — Read this entirely. It is the current working prototype. It contains:
   - `THEMES` — 3 visual themes (dark, light, blueprint)
   - `DEFAULT_CONFIG` — 1920×1080, 15 cols, 7 rows, margin 32, gap 16
   - `TEMPLATES` — Notion Command Center (15 sections), Blank 15×7, Stream Deck Compact
   - React state management for sections and canvas config
   - SVG canvas rendering with grid lines, section blocks, and accent bars
   - PNG export via HTML Canvas API
   - JSON import/export

2. **`ROADMAP.md`** — Understand what phase you're in before writing any code.

3. **`DECISIONS.md`** — Understand the architectural commitments before proposing anything new.

4. **`TODO.md`** — Check the "Now" section before starting work.

---

## Current Status

**Phase 1 is complete.** The project is a running Vite + React application.

- `npm run dev` — ✅ http://localhost:5173/
- `npm run build` — ✅ 1581 modules, 0 errors
- All 15 Notion Command Center sections render correctly
- PNG export, JSON save/load, and zoom controls all functional
- Git initialized with clean commit history on `master`

**Current milestone: Phase 2** — TypeScript type definitions + JSON schema validator.

---

## What NOT to Build Yet

Unless you are explicitly in the correct phase (see `ROADMAP.md`):

- ❌ Do NOT add drag-and-drop interactions yet (Phase 4)
- ❌ Do NOT build a template library yet (Phase 8)
- ❌ Do NOT add section icons yet (Phase 6+)
- ❌ Do NOT build export controls beyond PNG until Phase 6
- ❌ Do NOT add fake content, dashboard data, or placeholder tasks
- ❌ Do NOT create functional Touch Portal buttons or macros

---

## How to Use `tp-wireframe-layout.json` as Source of Truth

The seed layout file (`tp-wireframe-layout.json`) will define the Notion Command Center layout using this schema:

```json
{
  "config": {
    "width": 1920,
    "height": 1080,
    "cols": 15,
    "rows": 7,
    "margin": 32,
    "gap": 16,
    "themeId": "dark",
    "showGridLines": true
  },
  "sections": [
    {
      "id": "1",
      "title": "Capture Inbox",
      "col": 0,
      "row": 0,
      "colSpan": 3,
      "rowSpan": 2,
      "color": "#8b5cf6"
    }
    // ... 14 more sections
  ]
}
```

This JSON format is **the portable layout format for this project.** Do not invent a different schema without updating `DECISIONS.md`.

---

## Recommended Order of Development

Follow `ROADMAP.md` phases strictly:

```
Phase 0  → Documentation (current)
Phase 1  → Project setup (Vite, package.json, folder structure)
Phase 2  → TypeScript types + JSON schema validation
Phase 3  → Static canvas renderer from JSON (port app.js to proper src/)
Phase 4  → Editable section system (click-to-select, inline edit)
Phase 5  → Style presets and theme controls
Phase 6  → Export system (PNG, SVG, JSON)
Phase 7  → Touch Portal usability polish
Phase 8  → Template library and saved layouts
```

---

## Instructions for AI Coding Agents

If you are an AI assistant working on this project, read these rules before writing any code:

1. **Read `DECISIONS.md` first.** Do not propose an architecture that contradicts existing decisions without explicitly flagging the conflict and proposing a decision update.

2. **Read `ROADMAP.md` and `TODO.md` first.** Only work on the current phase unless explicitly told otherwise.

3. **Do not add fake content.** Section titles are the user's own planning labels. Do not invent fake task data, fake project names, fake calendar events, or fake dashboard content.

4. **Sections are empty planning containers.** The interior of each wireframe section should be blank with a faint dashed interior guide only. Do not add fake buttons or fake interactive elements.

5. **The JSON schema is the source of truth.** If you need to add new fields, document the decision in `DECISIONS.md` before implementing.

6. **Update `CHANGELOG.md`** for every meaningful change.

7. **Update `TODO.md`** when completing tasks.

8. **Do not install packages not listed in `DECISIONS.md`** without flagging and documenting the decision.

---

*Last updated: 2026-05-17 · Phase 1 — Complete*
