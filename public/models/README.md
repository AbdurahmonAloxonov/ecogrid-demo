# Local 3D map assets

## Garbage truck

- Source: https://tevy.dev/models/garbage-truck (pinned version 1, dated 2026-10-27)
- License: CC0 1.0 Universal, https://creativecommons.org/publicdomain/zero/1.0/
- Files: `garbage-truck-lod1.glb` (23,272 triangles, close selected truck) and `garbage-truck-lod2.glb` (6,674 triangles, other close trucks).
- Published size: 3.21 × 3.56 × 9.96 m. The model is used at its published metre scale on the map and is a generic conceptual municipal vehicle, not a record of Tashkent's actual fleet.
- SHA-256 LOD1: `260688d6ec8ee980db7911dfda123b535dd01c4f25f8f28440f0cf58ec07e0a4`
- SHA-256 LOD2: `d30fb03ad4294653b8409caf58a0ad572a9b9035a885f5e4ae57e5d4fcb638ae`

Both GLBs use Meshopt geometry and KTX2 textures. They are loaded once per map route, and clones share geometries and materials. At most 30 trucks are drawn in 3D. Existing map symbols remain the distance and loading fallback.

## Texture transcoder

`basis/basis_transcoder.js` and `basis/basis_transcoder.wasm` are copied from Three.js 0.187.0 `examples/jsm/libs/basis`. Their upstream source is https://github.com/BinomialLLC/basis_universal and their license is Apache 2.0. The complete license notice is in `basis/LICENSE`. Three.js itself is distributed under the MIT license: https://github.com/mrdoob/three.js/blob/master/LICENSE.
