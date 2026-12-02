# 3D truck visual verification

These are screenshots of the running `/admin/map?vehicle=EG-001` application in Google Chrome with WebGL 2, OpenFreeMap Tashkent vector tiles, and the simulated vehicle selected. The camera was moved for inspection while the vehicle was paused; the normal route simulation and map data were not changed.

| View | File | Camera |
| --- | --- | --- |
| Front | `ecogrid-front-lit.png` | Zoom 20.8, pitch 58°, facing the cab |
| Side | `ecogrid-side-lit.png` | Zoom 20.8, pitch 58°, perpendicular to route |
| Rear | `ecogrid-rear-lit.png` | Zoom 20.8, pitch 58°, facing the hopper |
| Elevated | `ecogrid-elevated-lit.png` | Zoom 20.8, pitch 25°, oblique |
| Playback and follow | `playback-follow.png` | Route playback running with camera follow |
| Final map | `final-map.png` | Normal selected-vehicle camera, after removing the temporary inspection hook |

The selected GPS position advanced from `[69.2782124172, 41.3115568067]` at simulation time 27.45 s to `[69.2778896953, 41.3109071020]` at 44.80 s. Camera follow placed the map center at the latter position. The 2D toggle was also checked in Chrome: pitch became 0°, building extrusions were hidden, 3D trucks were hidden, and map markers remained visible. Returning to 3D restored the extrusions and model.

In headless Chrome using SwiftShader, a two-second `requestAnimationFrame` sample at the normal selected-vehicle camera gave about 13 fps with one detailed truck. The same browser reached about 21 fps in 2D mode. This is a software-rendered measurement, not a benchmark of the specified Intel laptop, and the model's 117 draw primitives remain a performance limit.
