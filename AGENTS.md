# ECOGRID project guidance

## Scope and architecture
- This repository is a proof of concept, not a production government system. Keep every simulated value visibly labeled.
- `src/app` owns routing; `src/layouts` owns separate public/admin shells; `src/features` owns page-specific presentation; `src/components` holds shared visual primitives.
- `src/lib/data` owns central contracts and deterministic mock fixtures; `src/lib/api` owns REST transport and provider interfaces; `src/lib/realtime` owns future event contracts. Views must not embed transport logic.
- Admin routes live under `/admin`; the public site lives at `/`. Keep map and future heavy 3D experiences lazy-loaded.

## Design rules
- Premium industrial technology, not stock dashboard templates: graphite backgrounds, muted mineral neutrals, emerald signal color, fine borders, deliberate typography and restrained charts.
- Use consistent spacing, accessible semantic controls, responsive layout, keyboard-visible focus, and reduced-motion accommodation.
- Never imply mock telemetry is live. Display persistent simulation labeling on the admin shell and relevant views.

## Hardware and performance
- Target an 11th-gen i5 / 8 GB Linux laptop. Use WebGL 2, never WebGPU. No Docker, local model, gratuitous dependency, persistent 3D rendering, or eager heavyweight imports.
- Prefer CSS for decorative graphics. Instantiate maps only on their route; destroy map resources on unmount. Reserve React Three Fiber, Three.js and GSAP for a measured future public experience.

## Quality and security
- Strict TypeScript; lint, typecheck and build before handoff. Test user-visible workflows as implemented.
- No pretend authentication, authorization, encryption, audit compliance, AI inference, or production security. REST/WebSocket contracts are seams only until a real backend and threat model exist.
- No hidden synthetic randomness or fabricated external feeds. Mock datasets must be deterministic and marked as simulated.

## Roadmap
1. Foundation: layouts, navigation, typed fixtures/providers, overview, map proof, section shells.
2. Backend integration: versioned REST contracts, validation, auth/permissions, government data governance, observability.
3. Operational modules: fleet/collection/workforce workflows, facility and product inventories, documents and reporting.
4. Real-time telemetry and geospatial pipeline; verify capacity, attribution, privacy and failure states.
5. Public storytelling: progressively enhanced Three/R3F/GSAP, measured on target hardware; accessible static fallback.
