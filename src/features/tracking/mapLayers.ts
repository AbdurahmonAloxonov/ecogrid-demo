import type { FeatureCollection, LineString, Point, Polygon } from 'geojson'
import type { Map as MapLibre, GeoJSONSource } from 'maplibre-gl'
import type { Coordinate, TrackingSnapshot, VehicleStatus } from '../../lib/data/tracking'
import { routeSegments, type TrackingSimulation } from './simulation'
export const TRUCK_3D_ZOOM = 17.25

export interface TrackingLayers {
  vehicles: boolean
  workers: boolean
  routes: boolean
  geofences: boolean
  statuses: VehicleStatus[]
  workerShifts: Array<'on shift' | 'break' | 'off shift'>
}

const emptyCollection = (): FeatureCollection => ({ type: 'FeatureCollection', features: [] })
const lastWorkerFilter = new WeakMap<MapLibre, string>()

export function threeDimensionalVehicleIds(map: MapLibre, snapshot: TrackingSnapshot, selectedId: string | null, layers: TrackingLayers): string[] {
  if (!layers.vehicles || map.getZoom() < TRUCK_3D_ZOOM) return []
  const bounds = map.getBounds()
  const center = map.getCenter()
  const latitudeScale = Math.cos(center.lat * Math.PI / 180)
  return snapshot.vehicles
    .filter((vehicle) => layers.statuses.includes(vehicle.status) && bounds.contains(vehicle.position))
    .sort((a, b) => {
      if (a.id === selectedId) return -1
      if (b.id === selectedId) return 1
      const distance = (vehicle: typeof a) => ((vehicle.position[0] - center.lng) * latitudeScale) ** 2 + (vehicle.position[1] - center.lat) ** 2
      return distance(a) - distance(b)
    })
    .slice(0, 1)
    .map((vehicle) => vehicle.id)
}

function circle(center: Coordinate, radiusMeters: number): Coordinate[] {
  const points: Coordinate[] = []
  for (let index = 0; index <= 48; index++) {
    const angle = index / 48 * Math.PI * 2
    points.push([center[0] + Math.cos(angle) * radiusMeters / (111_320 * Math.cos(center[1] * Math.PI / 180)), center[1] + Math.sin(angle) * radiusMeters / 111_320])
  }
  return points
}

function addTruckImage(map: MapLibre): void {
  const canvas = document.createElement('canvas')
  canvas.width = 48
  canvas.height = 64
  const context = canvas.getContext('2d')
  if (!context) throw new Error('Truck marker icon could not be rendered.')
  context.shadowColor = '#000000aa'
  context.shadowBlur = 7
  context.fillStyle = '#0b1523'
  context.strokeStyle = '#a9c6e4'
  context.lineWidth = 2
  context.beginPath()
  context.roundRect(10, 4, 28, 56, 5)
  context.fill()
  context.stroke()
  context.shadowBlur = 0
  context.fillStyle = '#6cb6ff'
  context.beginPath()
  context.roundRect(13, 6, 22, 11, 2)
  context.fill()
  context.fillStyle = '#28415a'
  context.beginPath()
  context.roundRect(13, 20, 22, 33, 2)
  context.fill()
  context.strokeStyle = '#49729a'
  context.stroke()
  context.fillStyle = '#e8f4ff'
  context.fillRect(14, 56, 5, 2)
  context.fillRect(29, 56, 5, 2)
  map.addImage('ecogrid-truck-icon', context.getImageData(0, 0, 48, 64), { pixelRatio: 2 })
}

export function installTrackingLayers(map: MapLibre, simulation: TrackingSimulation): void {
  addTruckImage(map)
  for (const id of ['ecogrid-zones', 'ecogrid-completed', 'ecogrid-remaining', 'ecogrid-workers', 'ecogrid-vehicles']) {
    map.addSource(id, { type: 'geojson', data: emptyCollection() })
  }
  map.addLayer({ id: 'ecogrid-zone-fill', type: 'fill', source: 'ecogrid-zones', paint: { 'fill-color': '#4388bb', 'fill-opacity': 0.055 } })
  map.addLayer({ id: 'ecogrid-zone-line', type: 'line', source: 'ecogrid-zones', paint: { 'line-color': '#6daedb', 'line-opacity': .56, 'line-width': 1.5, 'line-dasharray': [3, 3] } })
  map.addLayer({ id: 'ecogrid-route-remaining', type: 'line', source: 'ecogrid-remaining', paint: { 'line-color': '#dcb36c', 'line-width': 5, 'line-opacity': .9, 'line-dasharray': [2, 1] } })
  map.addLayer({ id: 'ecogrid-route-completed', type: 'line', source: 'ecogrid-completed', paint: { 'line-color': '#62b9ef', 'line-width': 6, 'line-opacity': .92 } })
  map.addLayer({ id: 'ecogrid-worker-halo', type: 'circle', source: 'ecogrid-workers', paint: { 'circle-radius': 6, 'circle-color': '#142239', 'circle-stroke-color': '#9fcae9', 'circle-stroke-width': 1.5, 'circle-opacity': .92 } })
  map.addLayer({ id: 'ecogrid-worker-core', type: 'circle', source: 'ecogrid-workers', paint: { 'circle-radius': 2, 'circle-color': ['match', ['get', 'shift'], 'on shift', '#95efb0', 'break', '#f2c36b', '#86988d'] } })
  map.addLayer({ id: 'ecogrid-vehicle-halo', type: 'circle', source: 'ecogrid-vehicles', paint: { 'circle-radius': 17, 'circle-color': ['match', ['get', 'status'], 'moving', '#58b6f3', 'loading', '#e1b566', 'stopped', '#95a7b7', '#ee8b7f'], 'circle-opacity': .16, 'circle-blur': .45 } })
  map.addLayer({ id: 'ecogrid-vehicle-hit', type: 'circle', source: 'ecogrid-vehicles', paint: { 'circle-radius': 18, 'circle-opacity': 0 } })
  map.addLayer({ id: 'ecogrid-vehicle-icon', type: 'symbol', source: 'ecogrid-vehicles', filter: ['==', ['get', 'showMarker'], true], layout: { 'icon-image': 'ecogrid-truck-icon', 'icon-size': 1.3, 'icon-rotate': ['get', 'bearing'], 'icon-rotation-alignment': 'map', 'icon-allow-overlap': true } })
  const zones: FeatureCollection<Polygon> = { type: 'FeatureCollection', features: simulation.zones.map((zone) => ({ type: 'Feature', properties: { id: zone.id }, geometry: { type: 'Polygon', coordinates: [circle(zone.center, zone.radiusMeters)] } })) }
  ;(map.getSource('ecogrid-zones') as GeoJSONSource).setData(zones)
}

function setSource(map: MapLibre, id: string, data: FeatureCollection): void {
  ;(map.getSource(id) as GeoJSONSource).setData(data)
}

function setVisibility(map: MapLibre, id: string, visible: boolean): void {
  const visibility = visible ? 'visible' : 'none'
  if (map.getLayoutProperty(id, 'visibility') !== visibility) map.setLayoutProperty(id, 'visibility', visibility)
}

export function renderTrackingLayers(map: MapLibre, simulation: TrackingSimulation, snapshot: TrackingSnapshot, selectedId: string | null, layers: TrackingLayers, show3d = true): void {
  const detailedIds = new Set(show3d ? threeDimensionalVehicleIds(map, snapshot, selectedId, layers) : [])
  const vehicles: FeatureCollection<Point> = { type: 'FeatureCollection', features: snapshot.vehicles.filter((vehicle) => layers.statuses.includes(vehicle.status)).map((vehicle) => ({
    type: 'Feature', properties: { id: vehicle.id, bearing: vehicle.bearing, status: vehicle.status, showMarker: !detailedIds.has(vehicle.id) }, geometry: { type: 'Point', coordinates: vehicle.position },
  })) }
  setSource(map, 'ecogrid-vehicles', vehicles)
  const workerFilter = layers.workerShifts.join('|')
  if (layers.workers && lastWorkerFilter.get(map) !== workerFilter) {
    const workers: FeatureCollection<Point> = { type: 'FeatureCollection', features: snapshot.workers.filter((worker) => layers.workerShifts.includes(worker.shift)).map((worker) => ({
      type: 'Feature', properties: { id: worker.id, shift: worker.shift }, geometry: { type: 'Point', coordinates: worker.position },
    })) }
    setSource(map, 'ecogrid-workers', workers)
    lastWorkerFilter.set(map, workerFilter)
  }
  const selected = snapshot.vehicles.find((vehicle) => vehicle.id === selectedId)
  const route = selected && simulation.routes.find((item) => item.id === selected.routeId)
  const segments = route && selected ? routeSegments(route, selected.routeProgress, selected.routeDirection) : null
  for (const [id, coordinates] of [['ecogrid-completed', segments?.completed], ['ecogrid-remaining', segments?.remaining]] as const) {
    const data: FeatureCollection<LineString> = { type: 'FeatureCollection', features: coordinates && coordinates.length > 1 ? [{ type: 'Feature', properties: {}, geometry: { type: 'LineString', coordinates } }] : [] }
    setSource(map, id, data)
  }
  for (const id of ['ecogrid-vehicle-halo', 'ecogrid-vehicle-hit']) setVisibility(map, id, layers.vehicles)
  setVisibility(map, 'ecogrid-vehicle-icon', layers.vehicles)
  for (const id of ['ecogrid-worker-halo', 'ecogrid-worker-core']) setVisibility(map, id, layers.workers)
  for (const id of ['ecogrid-route-remaining', 'ecogrid-route-completed']) setVisibility(map, id, layers.routes)
  for (const id of ['ecogrid-zone-fill', 'ecogrid-zone-line']) setVisibility(map, id, layers.geofences)
}
