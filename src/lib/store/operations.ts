import { create } from 'zustand'
import type { ShiftStatus, TrackingSnapshot } from '../data/tracking'
import { batchesSeed, collectionsSeed, facilitiesSeed, maintenanceSeed, movementsSeed, productsSeed, vehiclesSeed, workersSeed, type CollectionRecord, type FacilityRecord, type MaintenanceRecord, type MovementRecord, type WorkerRecord } from '../data/operations'

export interface WorkerEdit {
  shift?: ShiftStatus
  facilityId?: string
  assignedVehicleId?: string | null
}

export interface OperationsState {
  vehicles: typeof vehiclesSeed
  workers: WorkerRecord[]
  collections: CollectionRecord[]
  facilities: FacilityRecord[]
  batches: typeof batchesSeed
  products: typeof productsSeed
  movements: MovementRecord[]
  maintenance: MaintenanceRecord[]
  workerEdits: Record<string, WorkerEdit>
  tracking: TrackingSnapshot | null
  publishTracking: (snapshot: TrackingSnapshot) => void
  editWorker: (id: string, patch: WorkerEdit) => void
  editCollection: (id: string, patch: Pick<CollectionRecord, 'weightTonnes' | 'volumeM3' | 'status'>) => void
  editFacilityStatus: (id: string, status: FacilityRecord['status']) => void
  editBatchStage: (id: string, stage: typeof batchesSeed[number]['stage']) => void
  addMovement: (record: Omit<MovementRecord, 'id'>) => void
  addMaintenance: (record: Omit<MaintenanceRecord, 'id'>) => void
}

export const useOperationsStore = create<OperationsState>((set) => ({
  vehicles: vehiclesSeed, workers: workersSeed, collections: collectionsSeed, facilities: facilitiesSeed,
  batches: batchesSeed, products: productsSeed, movements: movementsSeed, maintenance: maintenanceSeed,
  workerEdits: {}, tracking: null,
  publishTracking: (snapshot) => set({ tracking: snapshot }),
  editWorker: (id, patch) => set((state) => ({ workerEdits: { ...state.workerEdits, [id]: { ...state.workerEdits[id], ...patch } } })),
  editCollection: (id, patch) => set((state) => ({ collections: state.collections.map((record) => record.id === id ? { ...record, ...patch } : record) })),
  editFacilityStatus: (id, status) => set((state) => ({ facilities: state.facilities.map((facility) => facility.id === id ? { ...facility, status } : facility) })),
  editBatchStage: (id, stage) => set((state) => ({ batches: state.batches.map((batch) => batch.id === id ? { ...batch, stage } : batch) })),
  addMovement: (record) => set((state) => ({ movements: [{ ...record, id: `MOV-LOCAL-${state.movements.length + 1}` }, ...state.movements] })),
  addMaintenance: (record) => set((state) => ({ maintenance: [{ ...record, id: `MNT-LOCAL-${state.maintenance.length + 1}` }, ...state.maintenance] })),
}))

export function projectTracking(snapshot: TrackingSnapshot, state: Pick<OperationsState, 'workerEdits' | 'workers' | 'facilities'>): TrackingSnapshot {
  return {
    ...snapshot,
    workers: snapshot.workers.map((worker) => {
      const edit = state.workerEdits[worker.id]
      const roster = state.workers.find((item) => item.id === worker.id)
      const facilityId = edit?.facilityId ?? roster?.facilityId
      return { ...worker, shift: edit?.shift ?? worker.shift, facility: state.facilities.find((item) => item.id === facilityId)?.name ?? worker.facility }
    }),
  }
}
