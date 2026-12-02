# ECOGRID project guidance

## Scope and architecture
- This repository is a proof of concept, not a production government system. Keep every simulated value visibly labeled.
- `src/app` owns routing; `src/layouts` owns separate public/admin shells; `src/features` owns page-specific presentation; `src/components` holds shared visual primitives.
- `src/lib/data` owns central contracts and deterministic mock fixtures; `src/lib/api` owns REST transport and provider interfaces; `src/lib/realtime` owns future event contracts. Views must not embed transport logic.
- Phase 03 tracking lives in `src/features/tracking`: `simulation.ts` derives deterministic telemetry from real road vector features, `mapLayers.ts` owns MapLibre sources/layers, and `TrackingConsole.tsx` owns controls. Never replace road-bound movement with straight-line or invented geometry.
- Admin routes live under `/admin`; the public site lives at `/`. Keep map and future heavy 3D experiences lazy-loaded.

## Design rules
- Premium industrial technology, not stock dashboard templates: graphite backgrounds, muted mineral neutrals, emerald signal color, fine borders, deliberate typography and restrained charts.
- Use consistent spacing, accessible semantic controls, responsive layout, keyboard-visible focus, and reduced-motion accommodation.
- Never imply mock telemetry is live. Display persistent simulation labeling on the admin shell and relevant views.

## Hardware and performance
- Target an 11th-gen i5 / 8 GB Linux laptop. Use WebGL 2, never WebGPU. No Docker, local model, gratuitous dependency, persistent 3D rendering, or eager heavyweight imports.
- Prefer CSS for decorative graphics. Instantiate maps only on their route; destroy map resources on unmount. Reserve React Three Fiber, Three.js and GSAP for a measured future public experience.
- Keep 30 vehicles in batched MapLibre layers, update geometry outside React's high-frequency render path, and use efficient 2D symbols unless a suitable licensed, measured 3D asset is available.

## Quality and security
- Strict TypeScript; lint, typecheck and build before handoff. Test user-visible workflows as implemented.
- No pretend authentication, authorization, encryption, audit compliance, AI inference, or production security. REST/WebSocket contracts are seams only until a real backend and threat model exist.
- No hidden synthetic randomness or fabricated external feeds. Mock datasets must be deterministic and marked as simulated.

## Roadmap
1. Complete: foundation, Tashkent vector map, 3D buildings and explicit 2D/raster fallbacks.
2. Complete Phase 03 proof: road-bound simulated fleet/workforce, playback, sectors, filters and command map.
3. Phase 04 demo implementation: executive overview, fleet, workforce, collection, facilities, products and reports share deterministic records and a session-only store. Tracking snapshots feed fleet/workforce views and current KPIs; collection and batch edits feed material metrics and reports. Automated DOM and data-flow tests pass. Browser visual QA remains unverified because no controllable browser was available in the review environment.
4. Next: backend integration with versioned contracts, payload validation, identity/permissions, government data governance and observability.
5. Later: production operational workflows and real telemetry pipeline with capacity, provenance, privacy and failure-state verification.
6. Later: public storytelling with measured Three/R3F/GSAP enhancement and accessible static fallback.

## Current limitations
- Phase 04 is a simulated operations proof. Edits disappear on reload; reports export local demo records. There is no backend, real telemetry, customer CRM, authentication or authorization.
- Documents, AI Assistant and Settings are labeled previews with no working workflows. Do not treat these as completed CRM or AI modules.
- The map requires external OpenFreeMap tiles and WebGL 2 for interactive tracking; raster fallback has no tracking overlays. Visual map and print layout checks still need a browser session.
