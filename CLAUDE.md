# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Commands

- `npm run dev` — Start dev server (Vite + HMR)
- `npm run build` — Production build to `dist/`
- `npm run preview` — Preview production build
- `npm run lint` — ESLint (flat config, React rules)
- `npm run postinstall` — Copies pdf.worker.min.mjs to `public/` (runs automatically after `npm install`)

No test framework is configured.

## Architecture

PDF annotation app built with React 18 + Vite. Users upload a PDF, draw/write on it, then export as PNG or PDF.

**Key libraries:** Konva (react-konva) for canvas rendering, pdfjs-dist for PDF parsing, jsPDF for PDF export.

**State lives in `App.jsx`** — all drawing state (lines, texts, tool, stroke settings) is managed here and passed down as props. No state management library.

**Two components under `src/components/`:**
- `Canvas.jsx` — Konva Stage/Layer with drawing (pen/eraser via freehand lines), draggable text nodes, and an HTML textarea overlay for inline text editing. Tool selection (pen/eraser/text) is rendered as a floating panel inside this component.
- `Toolbar.jsx` — Top bar with PDF upload, color/size controls, clear, and export buttons.

**PDF flow:** PDF → pdfjs-dist renders page 1 to an offscreen canvas at 1.5x scale → canvas.toDataURL() → Konva Image background. Export rasterizes the Konva stage back to a data URL, then either downloads as PNG or embeds into a new jsPDF document.

**PDF worker:** `pdfjs-dist` requires `pdf.worker.min.mjs` in `public/`. The `postinstall` script handles this copy. The worker path is set globally in `App.jsx` via `pdfjsLib.GlobalWorkerOptions.workerSrc`.
