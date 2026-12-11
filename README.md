# Wonderfield: children's learning world (website source)

A static website. Serve the folder from any static host (for example `python3 -m http.server`) and open `index.html`.

## What it is
- A walkable 3D town and village (home, garden, neighbourhood, village, town, World Gate, Studio) plus trips to the body, the ocean floor, ancient Egypt and space. Children control their own 3D avatar (WASD/arrows, click or tap to walk, touch joystick).
- Learning experiences linked to curriculum objectives (data/curriculum-master.json), pitched at three levels (early, middle, older) chosen from the child's age, with a parent override.
- Every finished activity saves to the child's journal automatically; children can add a feeling, a note and who can see it.
- Grown-up area (household PIN), teacher area (demo school PIN), sound effects, read-aloud voices and background sounds, English/French/Spanish interface, accessibility options.

## How it is built
- Plain HTML, CSS and JavaScript, no build step. Script order in `index.html` matters.
- 3D uses three.js r170, loaded as an ES module from a CDN (jsDelivr, then unpkg, then cdnjs). If it cannot load or WebGL is missing, the site falls back to 2D pictures.
  For offline development, put `three.module.min.js` (r170) in `js/vendor/`; it is not included here.
- All 3D models are built in code (`js/w3d.js`: avatars, materials, lighting; `js/w3d-world.js`: the world). Surface detail (brick, roof tiles, wood, grass, water) is drawn by shader code, so there are no image or model files.
- Activities: `js/activities*.js`. Activity screens and celebration effects: `js/child.js`, `js/fx.js`, `css/app3.css`.
- Storage: `js/store.js` uses the Claude artifact database when available, otherwise the browser's localStorage.

## Limits
- One signed-in account holds one household; permissions between roles are enforced in app code only. Real separate logins, real schools and cross-family friends need a proper backend.
- The curriculum is a draft for expert review.
- Art is code-drawn. Commercial or CC0 3D model packs could be added by loading GLB files with three.js GLTFLoader once the site is hosted somewhere that can serve them.
