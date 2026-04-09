# ✏️ Whiteboard OS – Draw Freely

A sleek, modern **digital whiteboard** web application — draw with your finger, stylus, or mouse right in the browser. Zero dependencies, zero setup, pure vanilla HTML/CSS/JS.

![MIT License](https://img.shields.io/badge/license-MIT-blue.svg)
![Platform](https://img.shields.io/badge/platform-Web-brightgreen.svg)
![Vanilla JS](https://img.shields.io/badge/stack-HTML%20%7C%20CSS%20%7C%20JS-orange.svg)

---

## 🚀 Features

| Feature | Details |
|---|---|
| **🖊️ Pen Tool** | Smooth freehand drawing with adjustable brush size (1–50 px) |
| **🧽 Eraser Tool** | Custom circular eraser cursor with size scaling |
| **🎨 Color Palette** | 8 preset colors + a full custom color picker (conic gradient wheel) |
| **🔍 Zoom** | Scroll-wheel zoom, pinch-to-zoom on touch, zoom-in / zoom-out / reset buttons (0.25×–5×) |
| **🗺️ Pan** | Middle-click drag to pan around the canvas |
| **↩️ Undo / Redo** | Full undo/redo history (up to 40 states), supports `Ctrl+Z` / `Ctrl+Y` |
| **🗑️ Clear All** | One-click clear with a confirmation dialog to prevent accidents |
| **📱 Responsive** | Toolbar adapts at `860px` and `560px` breakpoints — works on desktop, tablet, and mobile |
| **✋ Touch & Stylus** | Native pointer-event support for finger, pen, and mouse input |

---

## 📂 Project Structure

```
whiteboard os -/
├── index.html   # App shell — toolbar, canvas, confirmation dialog
├── style.css    # Full design system (glassmorphism toolbar, animations, responsive breakpoints)
├── app.js       # Drawing engine, zoom/pan, undo/redo, tool switching, event handling
└── README.md    # You are here
```

---

## 🛠️ Getting Started

### Prerequisites

- Any modern web browser (Chrome, Firefox, Edge, Safari)

### Run Locally

1. **Clone or download** this repository.
2. Open `index.html` in your browser — that's it!

```bash
# Or serve it with any static file server, e.g.
npx serve .
```

> **Tip:** For the best experience on a tablet, open in full-screen mode and use a stylus.

---

## 🎨 Design Highlights

- **Glassmorphism toolbar** — frosted-glass background with `backdrop-filter: blur(18px)` and subtle shadows
- **Gradient branding** — the "Whiteboard" logo uses a `linear-gradient` text fill (`#4f6ef7 → #a855f7`)
- **Micro-animations** — fade-in overlay, slide-up dialog, hover scale transforms on swatches and buttons
- **Dot-grid background** — a `radial-gradient` pattern gives the canvas a notebook feel
- **Inter font** — loaded from Google Fonts for crisp, modern typography

---

## ⌨️ Keyboard Shortcuts

| Shortcut | Action |
|---|---|
| `Ctrl + Z` | Undo |
| `Ctrl + Y` / `Ctrl + Shift + Z` | Redo |
| Scroll wheel | Zoom in / out |

---

## 🏗️ Technical Details

### Canvas Engine (`app.js`)

- Uses the **Canvas 2D API** with an oversized canvas (`4000×4000` or `2× viewport`, whichever is larger) for a large working area.
- **Pointer Events** (`pointerdown`, `pointermove`, `pointerup`) unify mouse, touch, and pen input under a single API.
- **Pinch-to-zoom** is handled via `touchstart` / `touchmove` two-finger gesture detection.
- **Undo/Redo** stores full `ImageData` snapshots (capped at 40) for reliable state restoration.
- Wrapped in an **IIFE** (`(function(){ ... })()`) to avoid polluting the global scope.

### Styling (`style.css`)

- **CSS Custom Properties** for consistent theming (`--accent`, `--danger`, `--radius`, etc.)
- **Three responsive breakpoints**: full → `860px` (hide labels) → `560px` (compact mode, hide extra swatches)
- Custom-styled `<input type="range">` slider and `<input type="color">` picker

---

## 📄 License

This project is open source and available under the [MIT License](https://opensource.org/licenses/MIT).

---

## 🙌 Author

**Samrat** — built with ❤️ as a lightweight, no-nonsense drawing tool.
