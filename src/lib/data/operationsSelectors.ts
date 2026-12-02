import { DEMO_DATE, vehicleStatus, workerShift, type CollectionRecord, type ProcessingBatch, type VehicleRecord, type WorkerRecord } from './operations'
import type { Coordinate, ShiftStatus, VehicleStatus } from './tracking'
import type { OperationsState } from '../store/operations'

export interface VehicleView extends VehicleRecord {
  status: VehicleStatus
  speedKph: number
  fuelPercent: number
  loadPercent: number
  position: Coordinate | null
  outsideGeofence: boolean
}
export interface WorkerView extends WorkerRecord {
  shift: ShiftStatus
  position: Coordinate | null
}

export function fleetViews(state: OperationsState): VehicleView[] {
  return state.vehicles.map((record, index) => {
    const telemetry = state.tracking?.vehicles.find((item) => item.id === record.id)
    const status = telemetry?.status ?? vehicleStatus(index)
    return {
      ...record, status, speedKph: telemetry?.speedKph ?? (status === 'moving' ? 16 + index % 9 : 0),
      fuelPercent: telemetry?.fuelPercent ?? 91 - index % 12 * 3,
      loadPercent: telemetry?.loadPercent ?? 12 + index % 8 * 7,
      position: telemetry?.position ?? null, outsideGeofence: telemetry?.outsideGeofence ?? false,
    }
  })
}

export function workforceViews(state: OperationsState): WorkerView[] {
  return state.workers.map((record, index) => {
    const edit = state.workerEdits[record.id]
    const telemetry = state.tracking?.workers.find((item) => item.id === record.id)
    return {
      ...record, facilityId: edit?.facilityId ?? record.facilityId,
      assignedVehicleId: edit?.assignedVehicleId === undefined ? record.assignedVehicleId : edit.assignedVehicleId,
      shift: edit?.shift ?? telemetry?.shift ?? workerShift(index), position: telemetry?.position ?? null,
    }
  })
}

export function batchInput(state: OperationsState, batch: ProcessingBatch): number {
  const collection = state.collections.find((record) => record.id === batch.collectionId)
  return collection?.status === 'completed' ? collection.weightTonnes * batch.intakeShare : 0
}
export const batchOutput = (state: OperationsState, batch: ProcessingBatch) => batch.stage === 'complete' ? batchInput(state, batch) * batch.recoveryRate : 0

export function dailyMetrics(state: OperationsState, date = DEMO_DATE) {
  const fleet = fleetViews(state)
  const workers = workforceViews(state)
  const collections = state.collections.filter((record) => record.date === date)
  const completed = collections.filter((record) => record.status === 'completed')
  const batches = state.batches.filter((batch) => batch.date === date)
  const processed = batches.reduce((total, batch) => total + batchInput(state, batch), 0)
  const completedInput = batches.filter((batch) => batch.stage === 'complete').reduce((total, batch) => total + batchInput(state, batch), 0)
  const production = batches.reduce((total, batch) => total + batchOutput(state, batch), 0)
  return {
    activeVehicles: fleet.filter((item) => item.status === 'moving' || item.status === 'loading').length,
    activeWorkers: workers.filter((item) => item.shift === 'on shift').length,
    collectedTonnes: completed.reduce((total, record) => total + record.weightTonnes, 0),
    recyclingEfficiency: completedInput ? production / completedInput * 100 : 0,
    facilityUtilization: state.facilities.reduce((total, item) => total + item.capacityTonnesDay, 0) ? processed / state.facilities.reduce((total, item) => total + item.capacityTonnesDay, 0) * 100 : 0,
    productionTonnes: production,
    alerts: fleet.filter((item) => item.outsideGeofence).length + collections.filter((item) => item.status === 'missed').length + state.facilities.filter((item) => item.status !== 'operational').length,
    collectionEfficiency: collections.length ? completed.length / collections.length * 100 : 0,
  }
}

export function trendRows(state: OperationsState, start: string, end: string) {
  const dates = [...new Set(state.collections.filter((record) => record.date >= start && record.date <= end).map((record) => record.date))].sort()
  return dates.map((date) => {
    const records = state.collections.filter((record) => record.date === date && record.status === 'completed')
    const batches = state.batches.filter((batch) => batch.date === date)
    return {
      date, label: date.slice(5), collected: Number(records.reduce((total, record) => total + record.weightTonnes, 0).toFixed(1)),
      processed: Number(batches.reduce((total, batch) => total + batchInput(state, batch), 0).toFixed(1)),
      produced: Number(batches.reduce((total, batch) => total + batchOutput(state, batch), 0).toFixed(1)),
    }
  })
}

export function facilitySummary(state: OperationsState, facilityId: string, date = DEMO_DATE) {
  const batches = state.batches.filter((batch) => batch.facilityId === facilityId && batch.date === date)
  const incoming = batches.reduce((total, batch) => total + batchInput(state, batch), 0)
  const completedInput = batches.filter((batch) => batch.stage === 'complete').reduce((total, batch) => total + batchInput(state, batch), 0)
  const output = batches.reduce((total, batch) => total + batchOutput(state, batch), 0)
  const capacity = state.facilities.find((facility) => facility.id === facilityId)?.capacityTonnesDay ?? 0
  return { incoming, output, utilization: capacity ? incoming / capacity * 100 : 0, efficiency: completedInput ? output / completedInput * 100 : 0, batches: batches.length }
}

export function productInventory(state: OperationsState, productId: string) {
  const product = state.products.find((item) => item.id === productId)
  const production = state.batches.filter((batch) => batch.productId === productId).reduce((total, batch) => total + batchOutput(state, batch), 0)
  const receipts = state.movements.filter((item) => item.productId === productId && item.kind === 'receipt').reduce((total, item) => total + item.quantityTonnes, 0)
  const dispatches = state.movements.filter((item) => item.productId === productId && item.kind === 'dispatch').reduce((total, item) => total + item.quantityTonnes, 0)
  return (product?.openingTonnes ?? 0) + production + receipts - dispatches
}

export function collectionTotals(records: CollectionRecord[]) {
  const completed = records.filter((record) => record.status === 'completed')
  return { planned: records.length, completed: completed.length, tonnes: completed.reduce((total, record) => total + record.weightTonnes, 0), volumeM3: completed.reduce((total, record) => total + record.volumeM3, 0) }
}
