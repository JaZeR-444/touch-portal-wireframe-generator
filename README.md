# TP Zone Builder

Browser-based background organizer and layout builder for Touch Portal layouts.

TP Zone Builder helps you plan static page backgrounds for Touch Portal. It creates grid-aligned, titled section containers that can be exported as a PNG background, then used behind real Touch Portal buttons.

> [!IMPORTANT]
> This project exports static wireframe backgrounds. It does not create Touch Portal pages, buttons, macros, actions, widgets, or live dashboards.

## Contents

- [Overview](#overview)
- [Quick Start](#quick-start)
- [Core Workflow](#core-workflow)
- [Feature Map](#feature-map)
- [Using the Designer](#using-the-designer)
- [Templates](#templates)
- [Layout JSON Format](#layout-json-format)
- [Touch Portal Workflow](#touch-portal-workflow)
- [Project Structure](#project-structure)
- [Development Scripts](#development-scripts)
- [Roadmap](#roadmap)

## Overview

The app is a Vite and React single-page designer with an SVG canvas preview. You configure a canvas, define a grid, place named section containers, choose a visual theme, and export a full-resolution background image.

```mermaid
flowchart LR
  A[Choose starter layout] --> B[Configure canvas and grid]
  B --> C[Add or edit sections]
  C --> D[Preview SVG canvas]
  D --> E{Export format}
  E -->|PNG| F[Touch Portal background image]
  E -->|JSON| G[Reusable layout file]
  G --> C
```

## Quick Start

### Requirements

- Node.js 18 or newer
- npm

### Install and Run

```bash
npm install
npm run dev
```

Open the local URL printed by Vite, usually:

```text
http://localhost:5173/
```

### Build

```bash
npm run build
```

### Preview Production Build

```bash
npm run preview
```

## Core Workflow

```mermaid
flowchart TD
  Start([Open the designer]) --> Template[Select a starter layout]
  Template --> Canvas[Set export size, rows, columns, margin, and gap]
  Canvas --> Sections[Create section containers]
  Sections --> Properties[Edit title, grid position, span, and accent color]
  Properties --> Theme[Choose Dark, Notion Light, or Blueprint theme]
  Theme --> Preview[Inspect the SVG canvas preview]
  Preview --> ExportPNG[Export PNG background]
  ExportPNG --> TouchPortal[Set PNG as Touch Portal page background]
  TouchPortal --> Buttons[Place real Touch Portal buttons on top]
```

## Feature Map

```mermaid
mindmap
  root((TP Zone Builder))
    Canvas
      Width and height
      Rows and columns
      Outer margin
      Grid gap
      Placement grid toggle
    Sections
      Add section
      Select section
      Rename section
      Position by row and column
      Resize by row and column span
      Accent color swatches
      Delete selected section
    Templates
      Notion Command Center
      Blank 15x7 Grid
      Stream Deck Compact 5x3
    Themes
      Dark
      Notion Light
      Blueprint
    Import Export
      Import JSON
      Save JSON
      Export PNG
    View
      SVG preview
      Zoom in
      Zoom out
      Reset zoom
```

## Using the Designer

### Workspace Areas

| Area | Purpose |
| --- | --- |
| Top toolbar | Import JSON, save JSON, and export PNG backgrounds. |
| Left sidebar | Add sections, select layers, delete selected sections, and load starter layouts. |
| Center canvas | Preview the exact SVG layout that will be rasterized for PNG export. |
| Right sidebar | Edit selected section properties and global canvas/grid settings. |
| Zoom controls | Zoom in, zoom out, or reset the canvas preview scale. |

```mermaid
flowchart LR
  L[Left sidebar<br/>Layers and templates] --> C[Canvas preview<br/>SVG wireframe]
  R[Right sidebar<br/>Section and grid settings] --> C
  T[Top toolbar<br/>Import, save, export] --> C
  C --> Z[Zoom controls]
```

### Section Editing

Select a section from the canvas or the Elements list, then update its properties.

| Property | Description |
| --- | --- |
| Title | Label rendered in the section header. |
| Start Col (X) | Zero-based starting grid column. |
| Start Row (Y) | Zero-based starting grid row. |
| Width (Cols) | Number of grid columns the section spans. |
| Height (Rows) | Number of grid rows the section spans. |
| Accent Color | Header accent bar color. |

```mermaid
stateDiagram-v2
  [*] --> NoSelection
  NoSelection --> SectionSelected: click canvas section
  NoSelection --> SectionSelected: click element row
  SectionSelected --> Editing: change title, position, span, or color
  Editing --> SectionSelected: state updates
  SectionSelected --> NoSelection: click empty canvas
  SectionSelected --> Deleted: click trash
  Deleted --> NoSelection
```

### Canvas and Grid Settings

| Setting | Current Control | Notes |
| --- | --- | --- |
| Total Columns | Number input | Minimum 1, maximum 30. |
| Total Rows | Number input | Minimum 1, maximum 20. |
| Outer Margin | Range slider | Pixel inset around the grid. |
| Grid Gap | Range slider | Pixel spacing between cells. |
| Visual Theme | Select menu | Dark, Notion Light, or Blueprint. |
| Placement Grid Lines | Checkbox | Toggles dashed cell outlines. |
| Export Width | Number input | PNG/SVG canvas width in pixels. |
| Export Height | Number input | PNG/SVG canvas height in pixels. |

## Templates

The app currently ships with three in-app templates.

| Template | Canvas | Grid | Purpose |
| --- | ---: | ---: | --- |
| Notion Command Center | 1920 x 1080 | 15 x 7 | Full Touch Portal planning layout with 15 named sections. |
| Blank 15x7 Grid | 1920 x 1080 | 15 x 7 | Empty starting point for custom layouts. |
| Stream Deck Compact (5x3) | 800 x 480 | 5 x 3 | Compact layout with starter Audio and Scenes sections. |
| Notion Native Power-Triggers (5x4) | 1280 x 1024 | 5 x 4 | Notion-optimized layout for navigation, formatting, and global actions. |
| Notion OS & Apps Master (15x7) | 1920 x 1080 | 15 x 7 | Comprehensive layout for global OS nav, mail, calendar, and workspace views. |
| Adobe Master (5x4) | 1280 x 1024 | 5 x 4 | Tools, Layers, Timeline, and Canvas zones for creative work. |
| Audio Workstation (15x7) | 1920 x 1080 | 15 x 7 | Mixer, Transport, FX, and Playlist arrangement for music production. |

### Notion Command Center Sections

| Section | Column | Row | Span | Accent |
| --- | ---: | ---: | ---: | --- |
| Capture Inbox | 0 | 0 | 3 x 2 | `#8b5cf6` |
| Today | 3 | 0 | 4 x 2 | `#3b82f6` |
| Tasks | 7 | 0 | 3 x 2 | `#10b981` |
| Projects | 10 | 0 | 3 x 2 | `#0ea5e9` |
| Areas | 13 | 0 | 2 x 2 | `#f59e0b` |
| Resources | 0 | 2 | 4 x 2 | `#14b8a6` |
| Databases | 4 | 2 | 7 x 2 | `#8b5cf6` |
| Templates | 11 | 2 | 4 x 2 | `#eab308` |
| Meetings | 0 | 4 | 4 x 2 | `#ef4444` |
| Content | 4 | 4 | 4 x 2 | `#3b82f6` |
| AI Tools | 8 | 4 | 3 x 2 | `#d946ef` |
| Automations | 11 | 4 | 4 x 2 | `#06b6d4` |
| Archive | 0 | 6 | 4 x 1 | `#64748b` |
| Admin | 4 | 6 | 4 x 1 | `#f43f5e` |
| Search | 8 | 6 | 7 x 1 | `#3b82f6` |

```mermaid
flowchart TB
  subgraph RowGroup1["Rows 0-1"]
    A[Capture Inbox] --- B[Today] --- C[Tasks] --- D[Projects] --- E[Areas]
  end
  subgraph RowGroup2["Rows 2-3"]
    F[Resources] --- G[Databases] --- H[Templates]
  end
  subgraph RowGroup3["Rows 4-5"]
    I[Meetings] --- J[Content] --- K[AI Tools] --- L[Automations]
  end
  subgraph RowGroup4["Row 6"]
    M[Archive] --- N[Admin] --- O[Search]
  end
```

## Layout JSON Format

Layouts are saved as JSON with two required top-level keys:

- `config`: canvas, grid, spacing, theme, and grid-line settings.
- `sections`: ordered section container definitions.

Example:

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
  ]
}
```

```mermaid
classDiagram
  class Layout {
    Config config
    Section[] sections
  }

  class Config {
    number width
    number height
    number cols
    number rows
    number margin
    number gap
    string themeId
    boolean showGridLines
  }

  class Section {
    string id
    string title
    number col
    number row
    number colSpan
    number rowSpan
    string color
  }

  Layout --> Config
  Layout --> Section
```

## Touch Portal Workflow

Use the exported PNG as a visual guide inside Touch Portal.

```mermaid
sequenceDiagram
  participant Designer as TP Zone Builder
  participant File as PNG File
  participant TP as Touch Portal
  participant User as User

  User->>Designer: Configure layout
  User->>Designer: Export PNG background
  Designer->>File: touch-portal-wireframe.png
  User->>TP: Set PNG as page background
  User->>TP: Place functional buttons over sections
  TP-->>User: Grid-aligned control surface
```

### Exported PNG Contains

- Titled empty section containers
- Accent color bars
- Blank section interiors
- Faint dashed placement guides
- Optional grid cell outlines
- Canvas background theme
- Margin and gap spacing

### Exported PNG Does Not Contain

- Functional Touch Portal buttons
- Macros or actions
- Fake dashboard data
- Task lists, calendars, database rows, or live content
- Touch Portal page configuration

## Project Structure

```text
.
|-- public/
|   `-- tp-wireframe-layout.json
|-- src/
|   |-- App.jsx
|   |-- index.css
|   |-- main.jsx
|   `-- types/
|       `-- layout.ts
|-- app.js
|-- index.html
|-- package.json
|-- tailwind.config.js
|-- tp-wireframe-layout.json
`-- vite.config.js
```

| Path | Purpose |
| --- | --- |
| `src/App.jsx` | Main React designer implementation. |
| `src/index.css` | Tailwind entrypoint and global reset. |
| `src/main.jsx` | React app bootstrap. |
| `public/tp-wireframe-layout.json` | Browser-accessible seed layout. |
| `tp-wireframe-layout.json` | Root copy of the seed layout. |
| `app.js` | Earlier self-contained React prototype/reference. |
| `PROJECT_CONTEXT.md` | Project background and design constraints. |
| `ROADMAP.md` | Phased development plan. |
| `TODO.md` | Active task list. |
| `DECISIONS.md` | Architecture decision log. |
| `CHANGELOG.md` | Change history. |

## Development Scripts

### Windows Automation Scripts (Recommended)

| Script | Purpose |
| --- | --- |
| `run-dev.bat` | Starts the Vite development server (port 5173). |
| `install-dependencies.bat` | Installs project dependencies (`npm install`). |
| `build-production.bat` | Creates a production build in `dist/`. |

### CLI Commands

| Command | Description |
| --- | --- |
| `npm run dev` | Start the Vite development server. |
| `npm run build` | Build the production bundle into `dist/`. |
| `npm run preview` | Preview the production build locally. |

## Roadmap

The current app supports live SVG editing, JSON import/export, and PNG export. Planned enhancements are tracked in [`ROADMAP.md`](ROADMAP.md) and [`TODO.md`](TODO.md).

- [x] Vite and React project scaffold
- [x] SVG canvas rendering
- [x] Starter templates (Notion Command Center, Blank, Stream Deck, Power-Triggers, OS Master)
- [x] Section creation, selection, editing, and deletion
- [x] Canvas/grid controls
- [x] Theme selection
- [x] JSON import/export
- [x] PNG export
- [x] Direct SVG export
- [x] Export preview modal
- [x] Snap-to-grid section placement
- [x] Touch Portal canvas presets
- [ ] Template library persistence
- [ ] Section icons

## License

No license file is currently included. Add a `LICENSE` file before publishing or distributing the project.

---

Last updated: 2026-05-17
