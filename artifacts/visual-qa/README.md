# Chrome visual verification

Captured on 2026-12-02 with Google Chrome headless at desktop viewport sizes. The baseline was opened from an unmodified `HEAD` archive on port 5174; the redesign ran on port 5173. The map captures use real OpenFreeMap tiles and the local GLBs, with Chrome's software WebGL 2 renderer.

- `before-overview.png` and `after-overview.png`: same 1440 × 900 dashboard viewport.
- `after-map.png`: Tashkent vector geography, mapped building extrusions, route overlay, controls and simulation labeling.
- `truck-oblique.png` and `truck-side.png`: selected GLB truck at zoom 19.2–19.5, pitch 48–65°, from two bearings.
- `truck-playback.png`: same truck after playback resumed. Its telemetry changed from 41.3114913° N, 69.2781799° E at 00:29 to 41.3113221° N, 69.2780959° E at 00:34; the truck's position on the road changed in Chrome.
- `after-public.png`: public photographic hero with the revised cool palette.

Chrome also exercised 2D and 3D display controls and confirmed the vehicle list and route playback remained visible. Automated component and calculation tests cover the existing operational workflows. The screenshot environment uses software WebGL; hardware frame rate on the target Intel laptop was not measured.
