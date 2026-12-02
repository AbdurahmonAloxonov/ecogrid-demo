# ECOGRID client demonstration

ECOGRID is a visual proof of concept. Every operational number, fleet position, worker assignment, facility record and event is simulated. The Tashkent street, park, label and building footprint map is based on real OpenStreetMap geography; building heights are tile-derived and unverified.

## Start the demo

Use Node.js 20.19+ or 22.12+ and an internet connection for map tiles.

```sh
npm install
npm run dev
```

Open the local URL printed by Vite in Chrome. Visit `/` for the public site and `/admin` for the operations demo. For an offline build check, run `npm run build` and `npm run preview`; this does not make external map tiles available offline. Use a desktop viewport for the map presentation. A WebGL 2 browser is needed for interactive vector tracking; the raster fallback has no tracking overlays.

## Five-minute presentation

| Time | Route | Show |
| --- | --- | --- |
| 0:00–0:45 | `/` | Industrial visual story, five-stage material process, and the entry into the simulated operations workspace. The photos are conceptual generated imagery. |
| 0:45–1:25 | `/admin` | Executive KPIs and the persistent simulation label. Open the command map. |
| 1:25–2:45 | `/admin/map` | Real Tashkent streets and mapped buildings; select EG-001, zoom to the textured 3D rear-loader truck, follow it, pause or seek the 20-minute road-bound playback, then switch to the flat 2D vector view. |
| 2:45–3:40 | `/admin/fleet` and `/admin/collection` | Review linked fleet and collection records. Explain that local edits update the shared demo calculations for this browser session only. |
| 3:40–4:25 | `/admin/assistant` and `/admin/documents` | Ask a suggested operations question to show deterministic rules and provenance. Show local TXT/PDF extraction with a non-confidential sample if available. This is not a connected AI model. |
| 4:25–5:00 | `/admin/reports` | Filter, export demo CSV, and close with the distinction between the proof of concept and a production integration. |

## Implemented in this demo

- Public landing page with responsive storytelling, conceptual photography and reduced-motion support.
- Executive, fleet, workforce, collection, recycling facilities, products and reports views backed by one deterministic session-only store.
- Tashkent vector map with tile-derived streets, parks, labels and building footprints; 3D building extrusions and a 2D vector mode.
- Thirty simulated road-bound vehicles and 50 simulated workers, filters, selection, route playback, camera follow and a close-zoom 3D truck. The locally hosted model's attribution and license are in [public/models/README.md](public/models/README.md).
- Rule-based operations assistant; local PDF/TXT text extraction, search and downloadable analysis.
- Explicit raster fallback when WebGL 2 is unavailable or vector rendering fails.

## Data and limitations

The geographic features come from OpenFreeMap/OpenStreetMap tiles. The vehicle paths are derived from currently loaded real road vectors, but their assignments, positions, speeds, statuses, routes and events are deterministic simulation. Building heights may include tile defaults and are not surveyed measurements. The GLB is an illustrative asset, not an actual ECOGRID vehicle.

There is no backend, authentication, authorization, real telemetry, customer CRM, live facility feed, connected LLM, OCR or persisted edits. The assistant answers supported rule-based questions only. Documents and conversation history stay in browser memory and disappear on reload; do not use confidential files. The Settings page is a preview. The raster map cannot show tracking overlays. Interactive map tiles require external access. The close-zoom 3D model is limited to one vehicle while the rest use map symbols to fit the laptop demo budget.

## Production integration requirements

A production system would need approved data sources and contracts, identity and permissions, server-side persistence, telemetry ingestion and validation, facility and customer workflows, data governance, security review, monitoring and an approved server-side AI architecture. The existing REST, WebSocket and AI provider interfaces are integration seams, not connected services. The demo must not be presented as a production government system.

## Static deployment preparation

`npm run build` creates `dist`. Deploy `dist` to Vercel or Netlify using the included SPA rewrite files (`vercel.json`, `netlify.toml`, `public/_redirects`). Direct URLs such as `/admin` and `/admin/map` must serve `index.html`. Keep `/models/rear-loader-truck.glb` and its attribution file at the site root. Allow access to `tiles.openfreemap.org` and `www.openstreetmap.org` for the map and fallback. No external deployment has been performed as part of this repository release.
