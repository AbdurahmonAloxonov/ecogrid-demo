import { useEffect, useRef, useState } from 'react'
import { Map as MapLibre, NavigationControl, setWorkerUrl, type MapLayerMouseEvent } from 'maplibre-gl'
import workerUrl from 'maplibre-gl/dist/maplibre-gl-worker.mjs?worker&url'
import 'maplibre-gl/dist/maplibre-gl.css'
import { Box, Layers3, Map as MapIcon, TriangleAlert } from 'lucide-react'
import { useLocation } from 'react-router-dom'
import type { TrackingSnapshot } from '../../lib/data/tracking'
import { projectTracking, useOperationsStore } from '../../lib/store/operations'
import { TrackingConsole } from '../tracking/TrackingConsole'
import { installTrackingLayers, renderTrackingLayers, type TrackingLayers } from '../tracking/mapLayers'
import { advanceSimulation, createTrackingSimulation, extractRoadRoutes, seekSimulation, snapshotSimulation, type TrackingSimulation } from '../tracking/simulation'

setWorkerUrl(workerUrl)

const VECTOR_STYLE = 'https://tiles.openfreemap.org/styles/dark'
const RASTER_FALLBACK = 'https://www.openstreetmap.org/export/embed.html?bbox=69.245%2C41.285%2C69.315%2C41.337&layer=mapnik'
const CENTER: [number, number] = [69.2797, 41.3111]

type MapMode = '3d' | '2d' | 'raster'
type Verification = { streets: number; buildings: number; parks: number; labels: number }
type BuildingSelection = { height: number | null; estimated: boolean }
const initialLayers: TrackingLayers = { vehicles: true, workers: false, routes: true, geofences: false, statuses: ['moving', 'stopped', 'loading', 'maintenance'], workerShifts: ['on shift', 'break', 'off shift'] }

function colorizeMap(map: MapLibre) {
  const colors: Record<string, ['background-color' | 'fill-color' | 'line-color' | 'text-color', string]> = {
    background: ['background-color', '#101a15'], water: ['fill-color', '#193d3c'],
    waterway: ['line-color', '#255454'], landuse_residential: ['fill-color', '#1b2920'],
    landuse_park: ['fill-color', '#245139'], building: ['fill-color', '#2b4032'],
    highway_path: ['line-color', '#6a886f'], highway_minor: ['line-color', '#405447'],
    highway_major_casing: ['line-color', '#283a2d'], highway_major_inner: ['line-color', '#78917b'],
    highway_major_subtle: ['line-color', '#59745f'], highway_motorway_casing: ['line-color', '#365540'],
    highway_motorway_inner: ['line-color', '#88aa8c'], highway_motorway_subtle: ['line-color', '#5b8062'],
    highway_name_other: ['text-color', '#bdd0bd'], highway_name_motorway: ['text-color', '#c5d7c1'],
    place_other: ['text-color', '#a6c0a7'], place_suburb: ['text-color', '#b3c9b4'],
    place_village: ['text-color', '#b3c9b4'], place_town: ['text-color', '#cfdfc9'],
    place_city: ['text-color', '#d8e9d4'], place_city_large: ['text-color', '#e6f2df'],
    water_name: ['text-color', '#80bfc0'],
  }
  for (const [layer, [property, color]] of Object.entries(colors)) {
    if (map.getLayer(layer)) map.setPaintProperty(layer, property, color)
  }
  if (map.getLayer('building')) map.setPaintProperty('building', 'fill-outline-color', '#41624b')
  map.addLayer({
    id: 'ecogrid-green-space', type: 'fill', source: 'openmaptiles', 'source-layer': 'landcover',
    filter: ['in', ['get', 'class'], ['literal', ['wood', 'grass', 'park']]],
    paint: { 'fill-color': '#234b34', 'fill-opacity': .78 },
  }, 'waterway')
  map.addLayer({
    id: 'ecogrid-buildings-3d', type: 'fill-extrusion', source: 'openmaptiles', 'source-layer': 'building',
    minzoom: 14, filter: ['!=', ['get', 'hide_3d'], true],
    paint: {
      'fill-extrusion-color': ['case', ['==', ['get', 'render_height'], 5], '#a18958', '#5a9d71'],
      'fill-extrusion-height': ['coalesce', ['get', 'render_height'], 5],
      'fill-extrusion-base': ['coalesce', ['get', 'render_min_height'], 0],
      'fill-extrusion-opacity': .85,
    },
  }, 'highway_name_other')
}

export default function OperationsMap() {
  const location = useLocation()
  const targetVehicle = new URLSearchParams(location.search).get('vehicle')
  const targetWorker = new URLSearchParams(location.search).get('worker')
  const container = useRef<HTMLDivElement>(null)
  const mapRef = useRef<MapLibre | null>(null)
  const simulationRef = useRef<TrackingSimulation | null>(null)
  const selectedRef = useRef<string | null>(null)
  const layersRef = useRef<TrackingLayers>(initialLayers)
  const pausedRef = useRef(false)
  const speedRef = useRef(1)
  const followingRef = useRef(false)
  const [webgl2Available] = useState(() => !!document.createElement('canvas').getContext('webgl2'))
  const [mode, setMode] = useState<MapMode>(webgl2Available ? '3d' : 'raster')
  const [error, setError] = useState<string | null>(null)
  const [verification, setVerification] = useState<Verification | null>(null)
  const [selectedBuilding, setSelectedBuilding] = useState<BuildingSelection | null>(null)
  const [snapshot, setSnapshot] = useState<TrackingSnapshot | null>(null)
  const [selectedId, setSelectedId] = useState<string | null>(null)
  const [layers, setLayers] = useState(initialLayers)
  const [paused, setPaused] = useState(false)
  const [speed, setSpeed] = useState(1)
  const [following, setFollowing] = useState(false)
  const [selectedWorkerId, setSelectedWorkerId] = useState<string | null>(null)
  const selectedWorker = snapshot?.workers.find((worker) => worker.id === selectedWorkerId) ?? null

  const updateLayers = (next: TrackingLayers) => { layersRef.current = next; setLayers(next) }
  const selectVehicle = (id: string | null) => {
    selectedRef.current = id
    setSelectedId(id)
    if (!id) { followingRef.current = false; setFollowing(false); return }
    const vehicle = snapshot?.vehicles.find((item) => item.id === id)
    if (vehicle) mapRef.current?.easeTo({ center: vehicle.position, zoom: Math.max(mapRef.current.getZoom(), 15.5), duration: 550 })
  }
  const toggleFollow = (value: boolean) => { followingRef.current = value; setFollowing(value) }
  const togglePaused = (value: boolean) => { pausedRef.current = value; setPaused(value) }
  const changeSpeed = (value: number) => { speedRef.current = value; setSpeed(value) }
  const seek = (seconds: number) => {
    const simulation = simulationRef.current
    if (!simulation) return
    seekSimulation(simulation, seconds)
    const next = projectTracking(snapshotSimulation(simulation), useOperationsStore.getState())
    useOperationsStore.getState().publishTracking(next)
    setSnapshot(next)
  }

  useEffect(() => {
    if (!webgl2Available || !container.current) return
    let map: MapLibre
    let initialTilesVerified = false
    let animationFrame = 0
    let lastFrame = 0
    let lastRender = 0
    let lastUi = 0
    try {
      map = new MapLibre({
        container: container.current, style: VECTOR_STYLE, center: CENTER, zoom: 15.1,
        pitch: 58, bearing: -19,
        canvasContextAttributes: { contextType: 'webgl2', antialias: false },
      })
    } catch (cause) {
      queueMicrotask(() => {
        setError(`WebGL 2 map initialization failed: ${cause instanceof Error ? cause.message : String(cause)}`)
        setMode('raster')
      })
      return
    }
    mapRef.current = map
    const readinessTimer = window.setTimeout(() => {
      if (!initialTilesVerified) setError('Tashkent vector tiles did not become ready within 15 seconds. Check access to tiles.openfreemap.org or open the 2D fallback.')
    }, 15000)
    const resizeObserver = new ResizeObserver(() => map.resize())
    resizeObserver.observe(container.current)
    map.addControl(new NavigationControl({ visualizePitch: true }), 'bottom-left')
    map.on('error', (event) => setError(`Geographic vector data failed: ${event.error?.message ?? 'unknown tile or style error'}`))
    map.on('load', () => {
      try { colorizeMap(map) }
      catch (cause) {
        setError(`Geographic layers failed: ${cause instanceof Error ? cause.message : String(cause)}`)
        setMode('raster')
      }
    })
    map.on('idle', () => {
      if (!map.isStyleLoaded() || !map.areTilesLoaded()) return
      const count = (sourceLayer: string) => map.querySourceFeatures('openmaptiles', { sourceLayer }).length
      const next = {
        streets: count('transportation'), buildings: count('building'),
        parks: map.querySourceFeatures('openmaptiles', { sourceLayer: 'landcover' }).filter((feature) => ['wood', 'grass', 'park'].includes(String(feature.properties.class))).length
          + map.querySourceFeatures('openmaptiles', { sourceLayer: 'landuse' }).filter((feature) => feature.properties.class === 'park').length,
        labels: count('transportation_name') + count('place'),
      }
      setVerification(next)
      if (!initialTilesVerified) {
        if (Object.values(next).some((value) => value === 0)) {
          setError('The initial Tashkent view is missing a required vector source layer. Use the 2D fallback or check tile availability.')
        } else {
          initialTilesVerified = true
          window.clearTimeout(readinessTimer)
          setError(null)
          try {
            const routes = extractRoadRoutes(map.querySourceFeatures('openmaptiles', { sourceLayer: 'transportation' }))
            const simulation = createTrackingSimulation(routes)
            simulationRef.current = simulation
            installTrackingLayers(map, simulation)
            const firstSnapshot = projectTracking(snapshotSimulation(simulation), useOperationsStore.getState())
            useOperationsStore.getState().publishTracking(firstSnapshot)
            if (targetVehicle && firstSnapshot.vehicles.some((vehicle) => vehicle.id === targetVehicle)) {
              selectedRef.current = targetVehicle
              setSelectedId(targetVehicle)
              const vehicle = firstSnapshot.vehicles.find((item) => item.id === targetVehicle)!
              map.easeTo({ center: vehicle.position, zoom: 16.2, duration: 700 })
            }
            if (targetWorker) {
              const worker = firstSnapshot.workers.find((item) => item.id === targetWorker)
              if (worker) {
                layersRef.current = { ...layersRef.current, workers: true }
                setLayers(layersRef.current)
                setSelectedWorkerId(worker.id)
                map.easeTo({ center: worker.position, zoom: 16.2, duration: 700 })
              }
            }
            renderTrackingLayers(map, simulation, firstSnapshot, selectedRef.current, layersRef.current)
            setSnapshot(firstSnapshot)
            const frame = (time: number) => {
              if (!simulationRef.current) return
              if (!pausedRef.current && lastFrame) advanceSimulation(simulation, Math.min((time - lastFrame) / 1000, 5), speedRef.current)
              lastFrame = time
              if (time - lastRender > 90) {
                const next = projectTracking(snapshotSimulation(simulation), useOperationsStore.getState())
                renderTrackingLayers(map, simulation, next, selectedRef.current, layersRef.current)
                if (followingRef.current && selectedRef.current) {
                  const vehicle = next.vehicles.find((item) => item.id === selectedRef.current)
                  if (vehicle) map.jumpTo({ center: vehicle.position, bearing: vehicle.bearing - 20 })
                }
                lastRender = time
                if (time - lastUi > 500) { useOperationsStore.getState().publishTracking(next); setSnapshot(next); lastUi = time }
              }
              animationFrame = requestAnimationFrame(frame)
            }
            animationFrame = requestAnimationFrame(frame)
          } catch (cause) {
            setError(`Road-bound tracking unavailable: ${cause instanceof Error ? cause.message : String(cause)}`)
          }
        }
      }
    })
    const onBuildingClick = (event: MapLayerMouseEvent) => {
      const height = event.features?.[0]?.properties?.render_height
      setSelectedBuilding({ height: typeof height === 'number' ? height : null, estimated: height === 5 || typeof height !== 'number' })
    }
    map.on('click', 'ecogrid-buildings-3d', onBuildingClick)
    map.on('click', 'building', onBuildingClick)
    map.on('click', 'ecogrid-vehicle-icon', (event) => {
      const id = event.features?.[0]?.properties?.id
      if (typeof id === 'string') {
        selectedRef.current = id
        setSelectedId(id)
      }
    })
    map.on('click', 'ecogrid-worker-halo', (event) => {
      const id = event.features?.[0]?.properties?.id
      const simulation = simulationRef.current
      if (typeof id === 'string' && simulation) setSelectedWorkerId(id)
    })
    const onContextLost = () => {
      setError('WebGL 2 context was lost. Showing the 2D raster fallback.')
      setMode('raster')
    }
    map.getCanvas().addEventListener('webglcontextlost', onContextLost)
    return () => {
      cancelAnimationFrame(animationFrame)
      simulationRef.current = null
      window.clearTimeout(readinessTimer)
      resizeObserver.disconnect()
      map.getCanvas().removeEventListener('webglcontextlost', onContextLost)
      map.remove()
      mapRef.current = null
    }
  }, [webgl2Available, targetVehicle, targetWorker])

  useEffect(() => {
    const map = mapRef.current
    if (!map || mode === 'raster') return
    const applyMode = () => {
      if (!map.getLayer('ecogrid-buildings-3d')) return
      map.setLayoutProperty('ecogrid-buildings-3d', 'visibility', mode === '3d' ? 'visible' : 'none')
      map.easeTo({ pitch: mode === '3d' ? 58 : 0, bearing: mode === '3d' ? -19 : 0, duration: 450 })
    }
    if (map.isStyleLoaded()) applyMode()
    else map.once('load', applyMode)
    return () => { map.off('load', applyMode) }
  }, [mode])

  const rasterVisible = mode === 'raster' || !webgl2Available

  return <section className="overflow-hidden rounded-lg border border-white/10 bg-[#19221b]">
    <div className="flex flex-wrap items-center justify-between gap-4 border-b border-white/10 px-5 py-4">
      <div><p className="text-[10px] font-bold uppercase tracking-[.18em] text-emerald-400">Geospatial intelligence / Tashkent</p><h2 className="mt-1 text-lg font-semibold">Fleet command map</h2><p className="mt-1 text-xs text-[#91a794]">Real OpenStreetMap geography · simulated vehicles and workforce</p></div>
      <div className="flex items-center gap-1 rounded-md border border-white/10 bg-[#111a14] p-1" aria-label="Map display mode">
        <button type="button" onClick={() => setMode('3d')} disabled={!webgl2Available} className={`inline-flex items-center gap-2 rounded px-3 py-2 text-xs font-medium disabled:opacity-40 ${mode === '3d' ? 'bg-emerald-400 text-[#10231c]' : 'text-[#aec0ae] hover:text-white'}`}><Box size={15} /> 3D</button>
        <button type="button" onClick={() => setMode(webgl2Available ? '2d' : 'raster')} className={`inline-flex items-center gap-2 rounded px-3 py-2 text-xs font-medium ${mode !== '3d' ? 'bg-emerald-400 text-[#10231c]' : 'text-[#aec0ae] hover:text-white'}`}><MapIcon size={15} /> 2D</button>
      </div>
    </div>
    <div className="relative min-h-[620px] h-[calc(100vh-255px)] max-h-[1000px] bg-[#101a15]">
      <div ref={container} className={`h-full w-full ${rasterVisible ? 'invisible' : ''}`} aria-label="Interactive Tashkent vector map with streets, parks, labels and building footprints" />
      {rasterVisible && <div className="absolute inset-0"><iframe title="Tashkent 2D OpenStreetMap fallback" src={RASTER_FALLBACK} className="h-full w-full border-0" loading="lazy" referrerPolicy="no-referrer" /><div className="absolute top-4 left-4 max-w-sm rounded-md border border-amber-300/30 bg-[#16231c]/95 p-3 text-xs text-amber-100 shadow-xl">2D raster fallback · OpenStreetMap. The themed vector view requires WebGL 2 and OpenFreeMap tiles.</div></div>}
      {!rasterVisible && snapshot && <TrackingConsole snapshot={snapshot} selectedId={selectedId} onSelect={selectVehicle} layers={layers} onLayers={updateLayers} paused={paused} onPaused={togglePaused} speed={speed} onSpeed={changeSpeed} onSeek={seek} following={following} onFollow={toggleFollow} />}
      {!rasterVisible && selectedWorker && <div className="absolute bottom-28 left-3 z-20 rounded-md border border-emerald-300/25 bg-[#122118]/95 p-3 text-xs shadow-xl sm:left-5"><div className="flex justify-between gap-6"><strong>{selectedWorker.id} · simulated worker</strong><button type="button" onClick={() => setSelectedWorkerId(null)} aria-label="Close worker details">×</button></div><p className="mt-1 text-[#bdd0bf]">{selectedWorker.shift} · {selectedWorker.zoneId}</p><p className="text-[#8da994]">{selectedWorker.facility}</p></div>}
      {!rasterVisible && <div className="pointer-events-none absolute top-[110px] left-3 max-w-[220px] rounded-md border border-white/15 bg-[#142019]/90 p-2.5 text-[10px] shadow-xl backdrop-blur sm:left-5"><div className="flex items-center gap-2 font-bold text-emerald-300"><Layers3 size={13} /> {mode === '3d' ? '3D mapped buildings' : '2D mapped footprints'}</div><p className="mt-1 leading-4 text-[#a8bdab]">{mode === '3d' ? 'Green: tile-derived height; ochre: 5 m assumed. Height provenance is unverified.' : 'Real footprints; no extrusions.'}</p></div>}
      {!rasterVisible && !verification && !error && <div role="status" className="absolute bottom-4 left-4 rounded bg-[#142019]/90 px-3 py-2 text-[11px] text-[#c0d2c0] shadow">Loading Tashkent vector tiles and checking source layers…</div>}
      {selectedBuilding && !rasterVisible && <div className="absolute right-4 bottom-16 max-w-[260px] rounded-md border border-white/15 bg-[#142019]/95 p-4 text-xs shadow-xl"><p className="font-semibold text-white">Building footprint</p><p className="mt-2 text-[#b6c9b8]">Tile-derived height: {selectedBuilding.height === null ? 'unavailable' : `${selectedBuilding.height} m`}</p><p className="mt-1 text-amber-200">{selectedBuilding.estimated ? 'Assumed estimate / unverified' : 'Source-derived; measurement provenance unverified'}</p></div>}
      {error && <div role="alert" className="absolute right-4 bottom-4 left-4 flex flex-wrap items-center justify-between gap-3 rounded-md border border-amber-300/35 bg-[#241f16]/95 px-4 py-3 text-xs text-amber-100 shadow-xl"><span className="flex items-center gap-2"><TriangleAlert size={16} />{error}</span>{!rasterVisible && <button type="button" onClick={() => setMode('raster')} className="font-bold underline">Open 2D raster fallback</button>}</div>}
      {verification && !rasterVisible && !error && !snapshot && <div className="absolute bottom-4 left-4 rounded bg-[#142019]/90 px-3 py-2 text-[11px] text-emerald-200 shadow">Vector source features visible · streets {verification.streets} · buildings {verification.buildings} · parks/green {verification.parks} · labels {verification.labels}</div>}
    </div>
    <div className="flex flex-wrap justify-between gap-2 border-t border-white/10 px-5 py-3 text-[11px] text-[#869b89]"><span>{verification ? `Verified vector features: ${verification.streets} streets · ${verification.buildings} buildings · ${verification.parks} green · ${verification.labels} labels` : 'Initial camera: 41.3111° N, 69.2797° E'} · WebGL 2 / explicit 2D fallback</span><span>© OpenStreetMap contributors · OpenFreeMap / OpenMapTiles</span></div>
  </section>
}
