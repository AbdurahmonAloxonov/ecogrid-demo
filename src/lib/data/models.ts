export type DataOrigin = 'simulation' | 'api'

export interface DataEnvelope<T> {
  data: T
  origin: DataOrigin
  asOf: string
}

export interface Metric {
  id: string
  label: string
  value: string
  unit: string
  change: string
  direction: 'up' | 'down'
}

export interface TrendPoint {
  period: string
  collected: number
  recovered: number
}

export interface FleetUnit {
  id: string
  name: string
  district: string
  status: 'On route' | 'At facility' | 'Maintenance'
  loadPercent: number
}

export interface OperationalEvent {
  id: string
  category: string
  title: string
  description: string
  time: string
  tone: 'emerald' | 'amber' | 'neutral'
}

export interface DistrictSite {
  id: string
  name: string
  coordinates: [number, number]
  throughput: number
  type: 'Collection hub' | 'Recovery facility'
}

export interface OverviewSnapshot {
  metrics: Metric[]
  trend: TrendPoint[]
  fleet: FleetUnit[]
  events: OperationalEvent[]
  sites: DistrictSite[]
}
