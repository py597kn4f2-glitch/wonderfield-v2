# Wonderfield V2 — integrated family-testing build

## Start here
Open `index.html` (or serve this folder over HTTP). This is the original, full Wonderfield application — the walkable 3D home, garden, neighbourhood, village and town, with the World Gate and Studio. It is deliberately the main entry point.

## Family test area
Open `family-test.html` for the separate parent/child family-testing dashboard. It includes the family demo, journal, achievements and learning activities. The dashboard has a link back into the 3D world.

## Run locally
From this folder:

```bash
python3 -m http.server 8000
```

Then open `http://localhost:8000/`.

## Important prototype boundaries
- The 3D world and its activities are retained from the existing master source, not replaced by a generic dashboard.
- The family dashboard remains a demonstration frontend.
- No production authentication, cloud sync, secure cross-household permissions, real invitations or backend safeguarding controls are implemented. Do not enter sensitive personal information.
- Three.js is loaded from public CDNs with fallback URLs. An internet connection is required for the 3D renderer unless a local Three.js module is supplied.
- This is a test prototype, not a production service.
