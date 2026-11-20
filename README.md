# ProWall — 4K Procedural Wallpaper Studio

An interactive dark-mode 4K procedural laptop wallpaper studio and infinite generative gallery powered by **WebGL2 GLSL ES 3.00 fragment shaders** and **HTML5 Canvas** — zero static image files or external API quotas.

## Features
- **4 Real-Time GPU Shader Engines (16 Variants):**
  - **Mesh Gradients:** Silk Aurora, Obsidian Fluid, Chromatic Fold, Solar Melt
  - **Abstract Waves:** Contour Elevation, Silk Ribbons, Acoustic Ridges, Tidal Layers
  - **Geometric:** Neon Horizon, Isometric Prisms, Glassmorphic Rings, Crystal Facets
  - **Space:** Planetary Horizon, Deep Nebula, Solar Eclipse, Event Horizon
- **Infinite Procedural Gallery:** Responsive 3-column grid with color-coded category filters, **Randomize All** seed shuffling, quick card-level 4K PNG downloads, and infinite generation.
- **Interactive Pro Studio Modal:** Curated aesthetic palettes, custom Base/Primary/Secondary/Accent color pickers, seed variation shuffling (`R`), real-time Complexity/Distortion/Film Grain sliders, ambient live motion toggle, and a **Laptop Frame** preview (`L`) with switchable **macOS** and **Windows 11** overlays.
- **True Multi-Resolution Native PNG Export:** Renders off-screen at exact pixel dimensions without upscaling:
  - **4K UHD** (`3840 × 2160` — 16:9)
  - **MacBook Retina** (`3024 × 1964` — 16:10)
  - **Ultrawide QHD** (`3440 × 1440` — 21:9)
  - **1080p Full HD** (`1920 × 1080` — 16:9)

## Tech Stack
- React 19 + TypeScript + Vite 6 + Tailwind CSS v4 + Lucide Icons
- Native WebGL2 GLSL ES 3.00 Fragment Shaders + HTML5 2D Canvas Fallback

## Getting Started
```bash
npm install
npm run dev
```

Build for production:
```bash
npm run build
```
