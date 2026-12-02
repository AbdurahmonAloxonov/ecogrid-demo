import type { GeoJSONFeature } from 'maplibre-gl'
import type { Coordinate, OperationalZone, RoadRoute, TrackingEvent, TrackingSnapshot, VehicleStatus, VehicleTelemetry, WorkerTelemetry } from '../../lib/data/tracking'

const EARTH_METERS = 6_371_000
const DRIVABLE = new Set(['primary', 'secondary', 'tertiary', 'minor', 'service', 'trunk', 'motorway'])
export const SIMULATION_DURATION = 20 * 60
const TASHKENT_CENTER: Coordinate = [69.2797, 41.3111]

export function distanceMeters(start: Coordinate, end: Coordinate): number {
  const radians = Math.PI / 180
  const latitudeDelta = (end[1] - start[1]) * radians
  const longitudeDelta = (end[0] - start[0]) * radians
  const haversine = Math.sin(latitudeDelta / 2) ** 2 + Math.cos(start[1] * radians) * Math.cos(end[1] * radians) * Math.sin(longitudeDelta / 2) ** 2
  return 2 * EARTH_METERS * Math.asin(Math.sqrt(haversine))
}

function roadLine(coordinates: Coordinate[], id: string, roadClass: string): RoadRoute | null {
  const cumulativeMeters = [0]
  for (let index = 1; index < coordinates.length; index++) cumulativeMeters.push(cumulativeMeters[index - 1]! + distanceMeters(coordinates[index - 1]!, coordinates[index]!))
  const lengthMeters = cumulativeMeters.at(-1) ?? 0
  if (lengthMeters < 140) return null
  return { id, coordinates, cumulativeMeters, lengthMeters, roadClass }
}

export function extractRoadRoutes(features: GeoJSONFeature[]): RoadRoute[] {
  const routes: RoadRoute[] = []
  const seen = new Set<string>()
  for (const feature of features) {
    const roadClass = String(feature.properties.class ?? '')
    if (!DRIVABLE.has(roadClass)) continue
    const geometry = feature.geometry
    const lines = geometry.type === 'LineString' ? [geometry.coordinates] : geometry.type === 'MultiLineString' ? geometry.coordinates : []
    for (const line of lines) {
      const coordinates = line.filter((point) => point.length >= 2).map((point): Coordinate => [point[0]!, point[1]!])
      const key = `${roadClass}:${coordinates.map((point) => point.map((value) => value.toFixed(5)).join(',')).join(';')}`
      if (seen.has(key)) continue
      seen.add(key)
      const route = roadLine(coordinates, `road-${routes.length + 1}`, roadClass)
      if (route) routes.push(route)
    }
  }
  return routes.sort((left, right) => {
    const leftDistance = distanceMeters(pointAlongRoute(left, left.lengthMeters / 2).position, TASHKENT_CENTER)
    const rightDistance = distanceMeters(pointAlongRoute(right, right.lengthMeters / 2).position, TASHKENT_CENTER)
    return leftDistance - rightDistance
  }).slice(0, 90)
}

export function pointAlongRoute(route: RoadRoute, meters: number): { position: Coordinate; bearing: number; index: number } {
  const target = Math.max(0, Math.min(route.lengthMeters, meters))
  let index = 1
  while (index < route.cumulativeMeters.length - 1 && route.cumulativeMeters[index]! < target) index++
  const start = route.coordinates[index - 1]!
  const end = route.coordinates[index]!
  const segmentMeters = route.cumulativeMeters[index]! - route.cumulativeMeters[index - 1]!
  const fraction = segmentMeters ? (target - route.cumulativeMeters[index - 1]!) / segmentMeters : 0
  const position: Coordinate = [start[0] + (end[0] - start[0]) * fraction, start[1] + (end[1] - start[1]) * fraction]
  const angle = Math.atan2((end[0] - start[0]) * Math.cos(position[1] * Math.PI / 180), end[1] - start[1]) * 180 / Math.PI
  return { position, bearing: (angle + 360) % 360, index }
}

export function routeSegments(route: RoadRoute, progress: number, direction: 'outbound' | 'returning'): { completed: Coordinate[]; remaining: Coordinate[] } {
  const point = pointAlongRoute(route, progress * route.lengthMeters)
  const outbound = {
    completed: [...route.coordinates.slice(0, point.index), point.position],
    remaining: [point.position, ...route.coordinates.slice(point.index)],
  }
  return direction === 'outbound' ? outbound : { completed: [...outbound.remaining].reverse(), remaining: [...outbound.completed].reverse() }
}

export interface TrackingSimulation {
  routes: RoadRoute[]
  zones: OperationalZone[]
  timeSeconds: number
}

export function createTrackingSimulation(routes: RoadRoute[]): TrackingSimulation {
  if (routes.length < 30) throw new Error(`Only ${routes.length} usable Tashkent road geometries loaded; 30 are required for road-bound tracking.`)
  const chosen = Array.from({ length: 30 }, (_, index) => routes[index * 3]!)
  const zones = [0, 1, 2].map((index): OperationalZone => {
    const route = chosen[index * 10]!
    return { id: `ZONE-${index + 1}`, name: `Demo sector ${String.fromCharCode(65 + index)}`, center: pointAlongRoute(route, route.lengthMeters / 2).position, radiusMeters: 850 }
  })
  return { routes: chosen, zones, timeSeconds: 0 }
}

export function seekSimulation(simulation: TrackingSimulation, seconds: number): void {
  simulation.timeSeconds = Math.max(0, Math.min(SIMULATION_DURATION, seconds))
}

export function advanceSimulation(simulation: TrackingSimulation, deltaSeconds: number, speed: number): void {
  seekSimulation(simulation, (simulation.timeSeconds + deltaSeconds * speed) % SIMULATION_DURATION)
}

function vehicleStatus(index: number): VehicleStatus {
  if (index >= 28) return 'maintenance'
  if (index >= 25) return 'loading'
  if (index >= 21) return 'stopped'
  return 'moving'
}

function vehicleAt(simulation: TrackingSimulation, index: number): VehicleTelemetry {
  const route = simulation.routes[index]!
  const zone = simulation.zones[Math.floor(index / 10)]!
  const status = vehicleStatus(index)
  const nominalSpeed = 16 + index % 9
  const movementSeconds = status === 'moving' ? simulation.timeSeconds : 0
  const traveled = (movementSeconds * nominalSpeed / 3.6 + index * 37) % (route.lengthMeters * 2)
  const outbound = traveled <= route.lengthMeters
  const meters = outbound ? traveled : route.lengthMeters * 2 - traveled
  const position = pointAlongRoute(route, meters)
  const routeProgress = meters / route.lengthMeters
  return {
    id: `EG-${String(index + 1).padStart(3, '0')}`, routeId: route.id, zoneId: zone.id,
    position: position.position, bearing: outbound ? position.bearing : (position.bearing + 180) % 360,
    speedKph: status === 'moving' ? nominalSpeed : 0,
    fuelPercent: Math.max(14, Math.round(91 - index % 12 * 3 - movementSeconds / 85)),
    loadPercent: Math.min(96, Math.round(12 + index % 8 * 7 + movementSeconds / 45)),
    status, routeProgress, routeDirection: outbound ? 'outbound' : 'returning', etaSeconds: status === 'moving' ? Math.round((outbound ? route.lengthMeters - meters : meters) / (nominalSpeed / 3.6)) : null,
    outsideGeofence: distanceMeters(position.position, zone.center) > zone.radiusMeters,
  }
}

function workerAt(simulation: TrackingSimulation, index: number): WorkerTelemetry {
  const route = simulation.routes[(index * 7) % simulation.routes.length]!
  const position = pointAlongRoute(route, route.lengthMeters * ((index * 13 % 83) + 8) / 100).position
  const zone = [...simulation.zones].sort((left, right) => distanceMeters(position, left.center) - distanceMeters(position, right.center))[0]!
  return {
    id: `SIM-W${String(index + 1).padStart(3, '0')}`,
    position, zoneId: zone.id, facility: `Demo facility ${zone.id.at(-1)}`,
    shift: index % 10 === 0 ? 'off shift' : index % 7 === 0 ? 'break' : 'on shift',
  }
}

export function snapshotSimulation(simulation: TrackingSimulation): TrackingSnapshot {
  const vehicles = simulation.routes.map((_, index) => vehicleAt(simulation, index))
  const workers = Array.from({ length: 50 }, (_, index) => workerAt(simulation, index))
  const events: TrackingEvent[] = vehicles.filter((vehicle) => vehicle.outsideGeofence).slice(0, 5).map((vehicle) => ({
    id: `geo-${vehicle.id}`, timeSeconds: simulation.timeSeconds, vehicleId: vehicle.id,
    kind: 'geofence', message: `${vehicle.id} outside assigned demo sector`,
  }))
  events.push(...vehicles.filter((vehicle) => vehicle.status === 'loading' || vehicle.status === 'maintenance').slice(0, 4).map((vehicle) => ({
    id: `status-${vehicle.id}`, timeSeconds: simulation.timeSeconds, vehicleId: vehicle.id,
    kind: 'status' as const, message: `${vehicle.id} · ${vehicle.status}`,
  })))
  return { simulated: true, timeSeconds: simulation.timeSeconds, vehicles, workers, zones: simulation.zones, events }
}
