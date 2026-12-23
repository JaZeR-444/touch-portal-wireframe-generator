# INDEX — TP Zone Builder

> **Complete map of every file in this project.** Update this file when adding, removing, or reorganizing files.

---

## Root Documentation Files

| File | Purpose | Status |
|---|---|---|
| `README.md` | Project overview, feature list, tech stack placeholder, Touch Portal context | ✅ Exists |
| `START_HERE.md` | Onboarding guide for dev sessions and AI agents | ✅ Exists |
| `INDEX.md` | This file — root map of all project files | ✅ Exists |
| `CHANGELOG.md` | Keep-a-Changelog style record of all changes | ✅ Exists |
| `ROADMAP.md` | Phased development plan (Phase 0–8) | ✅ Exists |
| `PROJECT_CONTEXT.md` | Deep product context, user problem, design principles | ✅ Exists |
| `DECISIONS.md` | Architectural decision log (ADR-style) | ✅ Exists |
| `TODO.md` | Practical task list (Now / Next / Later / Open Questions) | ✅ Exists |

---

## Application Source Files

| File | Purpose | Status |
|---|---|---|
| `app.js` | Original React prototype — preserved as reference; superseded by `src/App.jsx` | ✅ Exists |
| `src/App.jsx` | Migrated from `app.js` — identical logic, proper Vite module context | ✅ Exists |
| `src/main.jsx` | React 18 `createRoot` entry point | ✅ Exists |
| `src/index.css` | Tailwind CSS directives + global resets | ✅ Exists |

---

## Seed Layout Files

| File | Purpose | Status |
|---|---|---|
| `tp-wireframe-layout.json` | Canonical Notion Command Center seed layout (root — source of truth) | ✅ Exists |
| `public/tp-wireframe-layout.json` | Same seed layout served as a static asset at runtime via Vite | ✅ Exists |

---

## Active Source Folder Structure (Phase 12 Complete)

The workspace has been structured with modular components, local SQLite persistence wrappers, schema validators, layout math engines, and JSON assets.

```
src/
├── main.jsx              # Vite entry point [✅ Exists]
├── App.jsx               # Root application component [✅ Exists]
├── index.css             # Styling & Notion Colors theme setup [✅ Exists]
├── components/           # UI Components [✅ Exists]
│   ├── AlignmentToolbar.jsx       # Card alignment controls [✅ Exists]
│   ├── Canvas.jsx                 # Grid/SVG canvas container [✅ Exists]
│   ├── CanvasRulers.jsx           # Top and left canvas rulers [✅ Exists]
│   ├── ConfirmDialog.jsx          # Reusable action confirmations [✅ Exists]
│   ├── ContextMenu.jsx            # Canvas block context actions [✅ Exists]
│   ├── ExportModal.jsx            # High-DPI PNG/SVG exporter dialog [✅ Exists]
│   ├── GridOverlay.jsx            # Interactive grid lines overlay [✅ Exists]
│   ├── ImportDropZone.jsx         # Layout file drag-and-drop handler [✅ Exists]
│   ├── KeyboardShortcutsPanel.jsx # Hotkeys reference panel [✅ Exists]
│   ├── MiniMapOverlay.jsx         # Small viewport navigator minimap [✅ Exists]
│   ├── SafeZoneOverlay.jsx        # Device safety border overlays [✅ Exists]
│   ├── SectionBlock.jsx           # Individual card renderer [✅ Exists]
│   ├── SnappingGuides.jsx         # Purple snapping lines helper [✅ Exists]
│   ├── StatusBar.jsx              # Bottom info/coordinate bar [✅ Exists]
│   ├── TemplateGalleryModal.jsx   # Interactive layout template store [✅ Exists]
│   └── ToastQueue.jsx             # Action notifications banner [✅ Exists]
├── db/                   # Local database/persistence wrappers [✅ Exists]
│   ├── sqlite-worker.js           # WASM SQLite worker thread [✅ Exists]
│   ├── useLayoutLibrary.js        # React hook for layouts DB sync [✅ Exists]
│   └── useSqlite.js               # SQLite connection provider hook [✅ Exists]
├── lib/                  # Utilities, schemas, and configurations [✅ Exists]
│   ├── IconEls.jsx                # Inline Lucide dynamic icons mapping [✅ Exists]
│   ├── iconSet.js                 # Complete JSON registry of whitelisted icons [✅ Exists]
│   ├── layoutMath.js              # Canonical grid sizing formulas [✅ Exists]
│   ├── layoutSchema.js            # JSON validation rules for cards & configs [✅ Exists]
│   ├── templates.js               # Custom layout preset details [✅ Exists]
│   └── themes.js                  # Color palette theme blueprints [✅ Exists]
└── types/                # Type contracts [✅ Exists]
    └── layout.ts                  # TypeScript schema definitions [✅ Exists]
```

---

## Active Public Assets Folder (Phase 12 Complete)

```
public/
├── tp-wireframe-layout.json       # Main seed layout JSON [✅ Exists]
└── data/                          # Data configuration schemas [✅ Exists]
    ├── canvas-presets.json        # Layout presets (resolution, columns) [✅ Exists]
    ├── colors.json                # Standard theme colors configuration [✅ Exists]
    ├── icons.json                 # Icons dictionary mapping [✅ Exists]
    ├── notion-colors.json         # Notion-inspired hex colors mapping [✅ Exists]
    ├── section-presets.json       # Default card types configurations [✅ Exists]
    ├── templates.json             # Bundle of starter templates [✅ Exists]
    └── themes.json                # Themes definitions [✅ Exists]
```

---

## Config Files (Phase 1 — Complete)

| File | Purpose | Status |
|---|---|---|
| `package.json` | NPM dependencies and scripts (`dev`, `build`, `preview`) | ✅ Exists |
| `vite.config.js` | Vite build config with `@vitejs/plugin-react`, port 5173 | ✅ Exists |
| `tailwind.config.js` | Tailwind v3 config with content paths | ✅ Exists |
| `postcss.config.js` | PostCSS pipeline: Tailwind + Autoprefixer | ✅ Exists |
| `index.html` | Vite HTML entry point | ✅ Exists |
| `.gitignore` | Ignores node_modules, dist, .vite, logs, OS files | ✅ Exists |

---

## Automation & Maintenance Scripts (Root)

| File | Purpose | Status |
|---|---|---|
| `run-dev.bat` | Starts the Vite development server | ✅ Exists |
| `install-dependencies.bat` | Installs project dependencies (npm install) | ✅ Exists |
| `build-production.bat` | Creates a production-ready build in `dist/` | ✅ Exists |

---

## File Status Key

| Symbol | Meaning |
|---|---|
| ✅ Exists | File is present and active |
| 📋 Planned | Agreed upon but not yet created |
| 🔮 Future | Aspirational, not yet decided |
| ❌ Removed | Intentionally deleted (with reason) |

---

*Last updated: 2026-05-22 · Phase 12 — Complete*
