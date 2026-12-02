import type { ShiftStatus, VehicleStatus } from './tracking'

export const DEMO_DATE = '2026-12-02'
export const vehicleId = (index: number) => `EG-${String(index + 1).padStart(3, '0')}`
export const workerId = (index: number) => `SIM-W${String(index + 1).padStart(3, '0')}`
export const vehicleStatus = (index: number): VehicleStatus => index >= 28 ? 'maintenance' : index >= 25 ? 'loading' : index >= 21 ? 'stopped' : 'moving'
export const workerShift = (index: number): ShiftStatus => index % 10 === 0 ? 'off shift' : index % 7 === 0 ? 'break' : 'on shift'

export interface VehicleRecord {
  id: string
  kind: 'Compactor' | 'Side-loader' | 'Roll-off'
  capacityTonnes: number
  facilityId: string
  serviceDue: string
}
export interface WorkerRecord {
  id: string
  name: string
  role: 'Driver' | 'Collection crew' | 'Facility operator'
  facilityId: string
  assignedVehicleId: string | null
  fictional: true
}
export type WasteCategory = 'Mixed municipal' | 'Paper' | 'Plastic' | 'Glass' | 'Organic' | 'Metal'
export interface CollectionRecord {
  id: string
  date: string
  scheduledAt: string
  vehicleId: string
  facilityId: string
  zoneId: string
  category: WasteCategory
  weightTonnes: number
  volumeM3: number
  status: 'completed' | 'scheduled' | 'missed'
}
export interface FacilityRecord {
  id: string
  name: string
  capacityTonnesDay: number
  status: 'operational' | 'reduced' | 'maintenance'
  stages: string[]
}
export interface ProcessingBatch {
  id: string
  date: string
  facilityId: string
  collectionId: string
  productId: string
  intakeShare: number
  recoveryRate: number
  stage: 'sorting' | 'washing' | 'reprocessing' | 'complete'
}
export interface ProductRecord {
  id: string
  name: string
  category: 'Raw material' | 'Recycled material' | 'Finished product'
  openingTonnes: number
}
export interface MovementRecord {
  id: string
  date: string
  productId: string
  kind: 'receipt' | 'dispatch'
  quantityTonnes: number
  reference: string
}
export interface MaintenanceRecord {
  id: string
  vehicleId: string
  date: string
  action: string
  note: string
}

const firstNames = ['Amira', 'Kamron', 'Malika', 'Javlon', 'Zarina', 'Timur', 'Nilufar', 'Sardor', 'Laylo', 'Bekzod']
const lastNames = ['Nazarova', 'Karimov', 'Rahimova', 'Sodiqov', 'Mirzayeva']
const facilityNames = ['Central sorting works', 'East recovery plant', 'South transfer depot']
const categories: WasteCategory[] = ['Paper', 'Plastic', 'Glass', 'Organic', 'Metal', 'Mixed municipal']

export const facilitiesSeed: FacilityRecord[] = facilityNames.map((name, index) => ({
  id: `FAC-${index + 1}`, name: `Demo ${name}`, capacityTonnesDay: [32, 28, 35][index]!, status: index === 2 ? 'reduced' : 'operational',
  stages: index === 2 ? ['Intake', 'Weighing', 'Transfer'] : ['Intake', 'Sorting', 'Processing', 'Quality check'],
}))
export const vehiclesSeed: VehicleRecord[] = Array.from({ length: 30 }, (_, index) => ({
  id: vehicleId(index), kind: index % 5 === 0 ? 'Roll-off' : index % 3 === 0 ? 'Side-loader' : 'Compactor',
  capacityTonnes: [8, 10, 12][index % 3]!, facilityId: facilitiesSeed[Math.floor(index / 10)]!.id,
  serviceDue: `2026-12-${String(8 + index % 19).padStart(2, '0')}`,
}))
export const workersSeed: WorkerRecord[] = Array.from({ length: 50 }, (_, index) => ({
  id: workerId(index), name: `${firstNames[index % firstNames.length]} ${lastNames[Math.floor(index / firstNames.length)]}`,
  role: index < 30 ? 'Driver' : index < 40 ? 'Collection crew' : 'Facility operator',
  facilityId: facilitiesSeed[Math.floor(index / 17) % 3]!.id,
  assignedVehicleId: index < 30 ? vehicleId(index) : index < 40 ? vehicleId(index - 30) : null,
  fictional: true,
}))
export const productsSeed: ProductRecord[] = [
  { id: 'MAT-01', name: 'Recovered paper fiber', category: 'Recycled material', openingTonnes: 22 },
  { id: 'MAT-02', name: 'Washed PET flake', category: 'Recycled material', openingTonnes: 16 },
  { id: 'MAT-03', name: 'Cullet blend', category: 'Raw material', openingTonnes: 18 },
  { id: 'PRD-01', name: 'Organic soil amendment', category: 'Finished product', openingTonnes: 9 },
  { id: 'PRD-02', name: 'Recovered metal concentrate', category: 'Finished product', openingTonnes: 7 },
]

export const collectionsSeed: CollectionRecord[] = Array.from({ length: 14 * 8 }, (_, index) => {
  const dayOffset = Math.floor(index / 8)
  const date = new Date(`${DEMO_DATE}T12:00:00Z`)
  date.setUTCDate(date.getUTCDate() - dayOffset)
  const day = date.toISOString().slice(0, 10)
  const slot = index % 8
  return {
    id: `COL-${String(index + 1).padStart(3, '0')}`, date: day, scheduledAt: `${day}T${String(7 + slot).padStart(2, '0')}:00`,
    vehicleId: vehicleId((slot + dayOffset * 3) % 30), facilityId: facilitiesSeed[slot % 3]!.id,
    zoneId: `ZONE-${slot % 3 + 1}`, category: categories[(slot + dayOffset) % categories.length]!,
    weightTonnes: Number((5.4 + (slot * 7 + dayOffset * 3) % 34 / 10).toFixed(1)),
    volumeM3: Number((18 + (slot * 11 + dayOffset * 4) % 37 / 2).toFixed(1)),
    status: dayOffset === 0 && slot >= 6 ? 'scheduled' : dayOffset > 0 && slot === 7 && dayOffset % 4 === 0 ? 'missed' : 'completed',
  }
})

const productForCategory: Partial<Record<WasteCategory, string>> = { Paper: 'MAT-01', Plastic: 'MAT-02', Glass: 'MAT-03', Metal: 'PRD-02', Organic: 'PRD-01' }
export const batchesSeed: ProcessingBatch[] = collectionsSeed.filter((record) => record.status === 'completed' && productForCategory[record.category]).map((record, index) => ({
  id: `BAT-${String(index + 1).padStart(3, '0')}`, date: record.date, facilityId: record.facilityId, collectionId: record.id,
  productId: productForCategory[record.category]!, intakeShare: .82, recoveryRate: [.71, .76, .82, .67, .73][index % 5]!,
  stage: record.date === DEMO_DATE && index % 5 === 0 ? 'sorting' : record.date === DEMO_DATE && index % 5 === 1 ? 'reprocessing' : 'complete',
}))
export const movementsSeed: MovementRecord[] = productsSeed.flatMap((product, index) => [
  { id: `MOV-${index * 2 + 1}`, date: '2026-12-01', productId: product.id, kind: 'receipt' as const, quantityTonnes: 3 + index, reference: 'Demo intake' },
  { id: `MOV-${index * 2 + 2}`, date: DEMO_DATE, productId: product.id, kind: 'dispatch' as const, quantityTonnes: 2 + index / 2, reference: 'Demo dispatch' },
])
export const maintenanceSeed: MaintenanceRecord[] = [
  { id: 'MNT-001', vehicleId: 'EG-029', date: '2026-12-01', action: 'Hydraulics inspection', note: 'Simulated workshop record' },
  { id: 'MNT-002', vehicleId: 'EG-030', date: '2026-11-28', action: 'Scheduled service', note: 'Simulated workshop record' },
]
