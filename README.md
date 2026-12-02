# ECOGRID

Foundation proof of concept for an intelligent circular economy platform. All operational figures, site locations, events and charts are **simulated demonstration data**; the geographic basemap is real. There is no backend, account system, AI service or production security.

## Run

Requires Node.js 20.19+ or 22.12+.

```sh
npm install
npm run dev
npm run typecheck
npm run lint
npm test
npm run build
```

Open `/` for the public concept site, `/admin` for the simulated operations overview, and `/admin/map` for the Phase 03 command map. Fleet, workforce, collection, facilities, products and reports have linked deterministic demo records. Local edits update related calculations during the browser session; they are not persisted or sent to a backend. Reports support date filters, CSV export, printing and a separately labeled current simulated fleet/workforce snapshot. Documents, assistant and settings remain previews. No customer CRM is implemented.

The map uses OpenFreeMap vector tiles derived from OpenStreetMap, centered on Tashkent. It renders actual streets, parks, labels and building footprints, with 3D extrusions from the tile `render_height` field. The 2D button switches to flat vector footprints while retaining tracking overlays; if WebGL 2 fails, an explicitly labeled OpenStreetMap raster embed is available without tracking overlays. External tile access is required.

The map extracts drivable line geometries from the loaded Tashkent `transportation` vector layer. Thirty **simulated** trucks interpolate along those real road lines; 50 **simulated** workers have demo IDs, shift states, sectors and facility assignments. Vehicle status, GPS, speed, fuel, load, ETA, route progress, sector alerts and command-center counts come from one deterministic playback state. Select a truck to see completed/remaining route segments, details and camera follow. The panel offers search, status/shift/layer filters, a 20-minute seekable history, pause/resume and 1×/2×/4× playback. Routes are tile-derived segments, not an optimized municipal road network; trucks reverse at segment ends, and ETAs are segment-end estimates. No real company, worker or telemetry information is used. If road tiles are unavailable or fewer than 30 usable lines load, tracking reports the blocker instead of drawing invented routes.

The vehicle symbol is an efficient custom 2D icon. No suitably licensed 3D garbage-truck asset is included, and 30 simultaneous detailed 3D models would exceed this laptop-first rendering budget. Geofence sectors are explicitly simulated. The raster fallback has no interactive tracking layer.

OpenMapTiles `render_height` can come from mapped height, building levels, or a default of 5 m. The public tile schema omits the original tag and provenance, so the UI marks 5 m values as assumed defaults and all other heights as source-derived but unverified. Do not use the map for surveyed building heights or engineering decisions.

## Boundaries

`src/lib/data` provides typed fixtures and telemetry contracts. `src/features/tracking/simulation.ts` is deterministic simulation logic, separate from `mapLayers.ts` rendering. `src/lib/api` holds opt-in REST adapters, and `src/lib/realtime` holds an opt-in WebSocket adapter; neither connects automatically. Those transport seams only check the message envelope and require production payload validation before use. No credentials should be put into browser code. A production implementation needs a separate backend, identity and authorization design, telemetry validation, data governance and security review.
