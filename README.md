# ECOGRID

Foundation proof of concept for an intelligent circular economy platform. All operational figures, site locations, events and charts are **simulated demonstration data**; the geographic basemap is real. There is no backend, account system, connected language model or production security.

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

Open `/` for the public concept site, `/admin` for the simulated operations overview, and `/admin/map` for the command map. Fleet, workforce, collection, facilities, products and reports have linked deterministic demo records. Local edits update related calculations during the browser session; they are not persisted or sent to a backend. Reports support date filters, CSV export, printing and a separately labeled current simulated fleet/workforce snapshot. These operational modules are demo records, not a connected customer CRM. Settings remains a preview.

The Phase 06 public experience at `/` tells the collection-to-manufacturing story with cinematic conceptual imagery, mouse-responsive photographic depth, GSAP/ScrollTrigger scroll transitions, an interactive five-stage process, and an authentic screenshot of the simulated admin overview. Its navigation and calls to action open the corresponding working admin routes. The two industrial photographs were generated specifically for this demonstration and optimized to WebP; they depict no real ECOGRID facility. The dashboard image was captured from this app in Chrome. No licensed machinery model is included in this project, so the process uses layered photography as the brief's visual fallback instead of a synthetic 3D factory. The public route creates no WebGL context and loads no map resources. Reduced-motion users receive a static experience.

`/admin/assistant` is a **rule-based demonstration copilot**. It answers supported fleet, workforce, collection, recycling, facility, inventory, anomaly and daily/weekly summary questions from the current session's shared operations store. Answers show provenance, explicit rules, structured tables or a seven-day chart, and links to source modules. Conversation history lasts until cleared or the page reloads. Unsupported questions receive a limitation response. `src/lib/ai/provider.ts` defines the provider boundary for a future approved server-side AI integration; no API key, external model call or operational-data transmission is implemented.

`/admin/documents` is a **local document analysis workspace**. Drag/drop or browse for PDF and UTF-8 TXT files up to 5 MB each. PDF.js is loaded only when a PDF is selected; text extraction, preview, search, word-frequency keywords, extractive sentence summary, metadata, downloadable TXT analysis and deletion work with actual file contents. Documents remain in browser memory and disappear on reload. A scanned/image-only PDF shows an explicit no-text state; OCR is not implemented. PDF preview uses the browser's PDF viewer. Do not upload confidential material to this proof of concept.

The map uses OpenFreeMap vector tiles derived from OpenStreetMap, centered on Tashkent. It renders actual streets, parks, labels and building footprints, with 3D extrusions from the tile `render_height` field. The 2D button switches to flat vector footprints while retaining tracking overlays; if WebGL 2 fails, an explicitly labeled OpenStreetMap raster embed is available without tracking overlays. External tile access is required.

The map extracts drivable line geometries from the loaded Tashkent `transportation` vector layer. Thirty **simulated** trucks interpolate along those real road lines; 50 **simulated** workers have demo IDs, shift states, sectors and facility assignments. Vehicle status, GPS, speed, fuel, load, ETA, route progress, sector alerts and command-center counts come from one deterministic playback state. Select a truck to see completed/remaining route segments, details and camera follow. The panel offers search, status/shift/layer filters, a 20-minute seekable history, pause/resume and 1×/2×/4× playback. Routes are tile-derived segments, not an optimized municipal road network; trucks reverse at segment ends, and ETAs are segment-end estimates. No real company, worker or telemetry information is used. If road tiles are unavailable or fewer than 30 usable lines load, tracking reports the blocker instead of drawing invented routes.

At close zoom, the selected vehicle uses a textured, locally hosted 3D rear-loader truck GLB rendered through a Three.js custom MapLibre WebGL 2 layer. The licensed model is described in [public/models/README.md](public/models/README.md). The GLB loads only when close zoom makes it visible; other vehicles and distant views use efficient map symbols. Geofence sectors are explicitly simulated. The raster fallback has no interactive tracking layer.

OpenMapTiles `render_height` can come from mapped height, building levels, or a default of 5 m. The public tile schema omits the original tag and provenance, so the UI marks 5 m values as assumed defaults and all other heights as source-derived but unverified. Do not use the map for surveyed building heights or engineering decisions.

## Boundaries

`src/lib/data` provides typed fixtures and telemetry contracts. `src/features/tracking/simulation.ts` is deterministic simulation logic, separate from `mapLayers.ts` rendering. `src/lib/api` holds opt-in REST adapters, and `src/lib/realtime` holds an opt-in WebSocket adapter; neither connects automatically. `src/lib/ai` holds the local copilot rules and future provider interface; any external model adapter belongs behind an approved server boundary. Those transport seams only check the message envelope and require production payload validation before use. No credentials should be put into browser code. A production implementation needs a separate backend, identity and authorization design, telemetry validation, data governance and security review.

## Demo deployment

Run `npm run build` and serve `dist` as a static site. Vercel uses `vercel.json`; Netlify uses `netlify.toml` and the copied `public/_redirects` rule. Both route direct requests such as `/admin` and `/admin/map` to the SPA entry point. The GLB is served from `/models/rear-loader-truck.glb`; keep `public/models/README.md` with the asset. The map still needs client access to OpenFreeMap vector tiles, and its raster fallback needs OpenStreetMap access. No deployment or environment secrets are required for the simulated demo. See [DEMO_GUIDE.md](DEMO_GUIDE.md) for a presentation sequence and release limitations.
