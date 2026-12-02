import type { FleetUnit, OperationalEvent } from '../data/models'
import type { TrackingSnapshot, VehicleTelemetry, WorkerTelemetry } from '../data/tracking'

export type OperationsMessage =
  | { type: 'fleet.updated'; payload: FleetUnit; sequence: number }
  | { type: 'event.created'; payload: OperationalEvent; sequence: number }

export interface OperationsStream {
  connect(onMessage: (message: OperationsMessage) => void, onError: (error: Event) => void): void
  disconnect(): void
}

export interface OperationsStreamFactory {
  create(url: string): OperationsStream
}

export type TrackingMessage =
  | { type: 'tracking.snapshot'; payload: TrackingSnapshot; sequence: number }
  | { type: 'vehicle.updated'; payload: VehicleTelemetry; sequence: number }
  | { type: 'worker.updated'; payload: WorkerTelemetry; sequence: number }

export interface TrackingStream {
  connect(onMessage: (message: TrackingMessage) => void, onError: (error: Error) => void): void
  disconnect(): void
}
