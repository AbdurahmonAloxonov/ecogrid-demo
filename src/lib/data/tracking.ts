export type Coordinate = [longitude: number, latitude: number]
export type VehicleStatus = 'moving' | 'stopped' | 'loading' | 'maintenance'
export type ShiftStatus = 'on shift' | 'break' | 'off shift'

export interface RoadRoute {
  id: string
  coordinates: Coordinate[]
  cumulativeMeters: number[]
  lengthMeters: number
  roadClass: string
}

export interface VehicleTelemetry {
  id: string
  routeId: string
  zoneId: string
  position: Coordinate
  bearing: number
  speedKph: number
  fuelPercent: number
  loadPercent: number
  status: VehicleStatus
  routeProgress: number
  routeDirection: 'outbound' | 'returning'
  etaSeconds: number | null
  outsideGeofence: boolean
}

export interface WorkerTelemetry {
  id: string
  position: Coordinate
  zoneId: string
  facility: string
  shift: ShiftStatus
}

export interface OperationalZone {
  id: string
  name: string
  center: Coordinate
  radiusMeters: number
}

export interface TrackingEvent {
  id: string
  timeSeconds: number
  vehicleId: string
  kind: 'geofence' | 'status'
  message: string
}

export interface TrackingSnapshot {
  simulated: true
  timeSeconds: number
  vehicles: VehicleTelemetry[]
  workers: WorkerTelemetry[]
  zones: OperationalZone[]
  events: TrackingEvent[]
}
