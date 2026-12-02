# ECOGRID

Foundation proof of concept for an intelligent circular economy platform. All operational figures, locations, events and charts are **simulated demonstration data**. There is no backend, account system, AI service or production security.

## Run

Requires Node.js 20.19+ or 22.12+.

```sh
npm install
npm run dev
npm run typecheck
npm run lint
npm run build
```

Open `/` for the public concept site, `/admin` for the operational preview. The map requires an internet connection for MapLibre demo tiles. It renders simulated district markers and extrusions over that external basemap. Other admin sections are explicitly marked foundation previews.

## Boundaries

`src/lib/data` provides typed fixtures through a provider contract. `src/lib/api` holds an opt-in REST adapter, and `src/lib/realtime` defines a future WebSocket interface; neither connects automatically. No credentials should be put into browser code. A production implementation needs a separate backend, identity and authorization design, data contracts and security review.
