# ECOGRID project guidance

## Scope and architecture
- This repository is a proof of concept, not a production government system. Keep every simulated value visibly labeled.
- `src/app` owns routing; `src/layouts` owns separate public/admin shells; `src/features` owns page-specific presentation; `src/components` holds shared visual primitives.
- `src/lib/data` owns central contracts and deterministic mock fixtures; `src/lib/api` owns REST transport and provider interfaces; `src/lib/realtime` owns future event contracts. Views must not embed transport logic.
- Phase 03 tracking lives in `src/features/tracking`: `simulation.ts` derives deterministic telemetry from real road vector features, `mapLayers.ts` owns MapLibre sources/layers, and `TrackingConsole.tsx` owns controls. Never replace road-bound movement with straight-line or invented geometry.
- Phase 05 copilot rules and the future provider contract live in `src/lib/ai`; local PDF/TXT extraction and analysis live in `src/lib/documents`. Keep operational calculations tied to the shared store/selectors. Do not add browser-side model credentials or document uploads.
- Admin routes live under `/admin`; the public site lives at `/`. Keep map and future heavy 3D experiences lazy-loaded.
- Phase 06 public storytelling lives in `src/features/sections/PublicHome.tsx` and its route-local CSS. The two industrial photos in `src/assets/public` are generated conceptual images; the admin overview image is an actual Chrome capture. Do not present them as real facilities or live data.

## Design rules
- Premium industrial technology, not stock dashboard templates: graphite and navy backgrounds, muted mineral neutrals, restrained electric-blue accents, green reserved for meaningful status, fine borders, deliberate typography and restrained charts.
- Use consistent spacing, accessible semantic controls, responsive layout, keyboard-visible focus, and reduced-motion accommodation.
- Never imply mock telemetry is live. Display persistent simulation labeling on the admin shell and relevant views.

## Hardware and performance
- Target an 11th-gen i5 / 8 GB Linux laptop. Use WebGL 2, never WebGPU. No Docker, local model, gratuitous dependency, persistent 3D rendering, or eager heavyweight imports.
- Prefer CSS for decorative graphics. Instantiate maps only on their route; destroy map resources on unmount. The map's Three.js custom layer and the public route's GSAP experience remain route-local and lazy-loaded.
- Keep 30 vehicles in batched MapLibre layers and update geometry outside React's high-frequency render path. Use the locally licensed truck GLB for the selected vehicle at close zoom and efficient symbols at distance. Do not replace or eagerly load the model.

## Quality and security
- Strict TypeScript; lint, typecheck and build before handoff. Test user-visible workflows as implemented.
- No pretend authentication, authorization, encryption, audit compliance, connected AI inference, or production security. The copilot is explicitly deterministic rule-based analysis; REST/WebSocket/AI provider contracts are seams only until a real backend and threat model exist.
- No hidden synthetic randomness or fabricated external feeds. Mock datasets must be deterministic and marked as simulated.

## Roadmap
1. Complete: foundation, Tashkent vector map, 3D buildings and explicit 2D/raster fallbacks.
2. Complete Phase 03 proof: road-bound simulated fleet/workforce, playback, sectors, filters and command map.
3. Phase 04 demo implementation: executive overview, fleet, workforce, collection, facilities, products and reports share deterministic records and a session-only store. Tracking snapshots feed fleet/workforce views and current KPIs; collection and batch edits feed material metrics and reports.
4. Phase 05 demo implementation: the assistant calculates supported answers from the current operations store with rule provenance, history, tables/charts and module links. Documents accepts local PDF/TXT files, extracts actual text, provides preview/search/metadata/keywords/extractive summaries/report download/deletion, and states when OCR would be needed. PDF.js loads only on PDF selection. Automated calculations, validation and synthetic PDF extraction tests pass; headless Chrome verified route rendering, a collection answer, TXT/PDF extraction and deletion.
5. Phase 06 public experience: cinematic photographic hero, oversized editorial copy, GSAP/ScrollTrigger scroll reveals, sticky five-stage material narrative with pointer depth, authentic admin preview, functional navigation and closing CTA. Desktop and mobile Chrome captures were reviewed; mobile has no horizontal overflow. No licensed machinery model is included in the project, so the allowed layered-photography fallback is used rather than fabricated 3D equipment.
6. Final demo release: desktop and mobile Chrome route checks, production SPA rewrites, client guide and release gates. The map retains real Tashkent geography, a locally hosted licensed 3D truck at close zoom and explicit 2D/raster fallbacks.
7. Next: backend integration with versioned contracts, payload validation, identity/permissions, government data governance and observability.
8. Later: production operational workflows and real telemetry pipeline with capacity, provenance, privacy and failure-state verification.

## Current limitations
- Phase 04 is a simulated operations proof. Edits disappear on reload; reports export local demo records. There is no backend, real telemetry, customer CRM, authentication or authorization.
- The assistant is a finite rule-based demo, not an LLM; it cannot answer arbitrary questions. Conversation history and uploaded documents are browser-memory only. Document analysis has no OCR, language model, persistence or server integration. Settings is still a preview.
- The map requires external OpenFreeMap tiles and WebGL 2 for interactive tracking; raster fallback has no tracking overlays. The detailed GLB is limited to one close-zoom vehicle to fit the laptop demo budget. Browser QA uses headless Chrome software rendering, not a measured 11th-generation i5 laptop; printed report layout is not independently verified.
