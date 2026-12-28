# M2 Safar — Rebuild

This is the clean, separate rebuild track. The existing game remains on `main`.

## Direction
Build an original Pakistan M-2 motorway driving simulator using:
- Three.js + Vite, split into independent modules.
- OpenStreetMap road alignment and an openly licensed elevation source.
- Explicit asset licence records; no Motorway Madness code or unlicensed assets.
- Mobile-first pointer controls designed for iPhone and iPad.

## Current milestone
**Foundation only.** This folder is the new project scaffold. It is not yet a geographically accurate or production-ready game. The first playable slice must establish the renderer, road/world module boundaries, and touch controls before detailed Salt Range terrain is added.

## Run locally
```bash
cd rebuild
npm install
npm run dev
```

Build with `npm run build`. The output is `dist/`.

## Planned modules
- `src/world/`: road geometry, terrain, scenery, landmarks.
- `src/vehicles/`: player vehicle and physics.
- `src/traffic/`: AI traffic.
- `src/input/`: multi-touch controls.
- `src/ui/`: HUD and pause menu.

## Safety
Do not merge this branch into `main` until the user has tested the build on their iPhone and iPad and approved the switch. Keep all original assets with their source and licence notes.
