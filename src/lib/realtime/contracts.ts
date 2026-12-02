import type { FleetUnit, OperationalEvent } from '../data/models'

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
