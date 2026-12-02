import { DEMO_DATE } from '../data/operations'
import { dailyMetrics, facilitySummary, fleetViews, productInventory, trendRows, workforceViews } from '../data/operationsSelectors'
import type { OperationsState } from '../store/operations'
import type { AiOperationsProvider, InsightAnswer } from './provider'

const tonnes = (value: number) => `${value.toFixed(1)} t`
const percent = (value: number) => `${value.toFixed(1)}%`
const source = 'Deterministic simulated records in this browser session. Map playback is used only if opened.'
const links = (label: string, href: string) => [{ label, href }]

function lastSevenDays(state: OperationsState) {
  const start = new Date(`${DEMO_DATE}T12:00:00Z`)
  start.setUTCDate(start.getUTCDate() - 6)
  return trendRows(state, start.toISOString().slice(0, 10), DEMO_DATE)
}

export function answerOperations(question: string, state: OperationsState): InsightAnswer {
  const q = question.trim().toLowerCase().replace(/[?.,!]/g, '')
  const metrics = dailyMetrics(state)
  const fleet = fleetViews(state)
  const workers = workforceViews(state)
  const facilities = state.facilities.map((facility) => ({ ...facility, ...facilitySummary(state, facility.id) }))
  const today = state.collections.filter((record) => record.date === DEMO_DATE)
  const seven = lastSevenDays(state)
  const base = { source, supported: true }

  if (/weekly|last seven|7 days|seven days|compare recycling/.test(q)) {
    const totalCollected = seven.reduce((sum, row) => sum + row.collected, 0)
    const totalProduced = seven.reduce((sum, row) => sum + row.produced, 0)
    return { ...base, title: 'Seven-day material performance', summary: `${tonnes(totalCollected)} collected and ${tonnes(totalProduced)} recovered across ${seven.length} simulated days.`, table: { columns: ['Date', 'Collected', 'Processed', 'Produced'], rows: seven.map((row) => ({ cells: [row.date, tonnes(row.collected), tonnes(row.processed), tonnes(row.produced)], href: '/admin/reports' })) }, chart: seven.map((row) => ({ label: row.label, value: row.produced })), links: links('Open dated reports', '/admin/reports'), note: 'Chart shows recovered output in tonnes. Totals sum displayed daily rows.' }
  }
  if (/today.*summary|daily.*summary|operational summary|summari[sz]e today|generate today/.test(q)) {
    return { ...base, title: `Operational summary · ${DEMO_DATE}`, summary: `${tonnes(metrics.collectedTonnes)} collected; ${tonnes(metrics.productionTonnes)} recovered. ${metrics.activeVehicles} of ${fleet.length} vehicles active and ${metrics.activeWorkers} of ${workers.length} workers on shift.`, table: { columns: ['Measure', 'Simulated value'], rows: [['Collection completion', percent(metrics.collectionEfficiency)], ['Recovery yield', percent(metrics.recyclingEfficiency)], ['Facility utilization', percent(metrics.facilityUtilization)], ['Operational signals', String(metrics.alerts)]].map((cells) => ({ cells })) }, links: [{ label: 'Collection ledger', href: '/admin/collection' }, { label: 'Reports', href: '/admin/reports' }], note: 'Snapshot fleet and workforce states may come from the last map playback; material figures use dated demo records.' }
  }
  if (/anomal|alert|exception|risk/.test(q)) {
    const rows = [
      ...fleet.filter((vehicle) => vehicle.status === 'maintenance').map((vehicle) => ({ cells: ['Maintenance', vehicle.id, 'Unit marked for service'], href: `/admin/map?vehicle=${vehicle.id}` })),
      ...fleet.filter((vehicle) => vehicle.outsideGeofence).map((vehicle) => ({ cells: ['Geofence', vehicle.id, 'Outside simulated sector'], href: `/admin/map?vehicle=${vehicle.id}` })),
      ...today.filter((record) => record.status === 'missed').map((record) => ({ cells: ['Collection', record.id, 'Missed demo circuit'], href: '/admin/collection' })),
      ...facilities.filter((facility) => facility.status !== 'operational').map((facility) => ({ cells: ['Facility', facility.name, `${facility.status} operating state`], href: '/admin/facilities' })),
      ...facilities.filter((facility) => facility.utilization >= 80).map((facility) => ({ cells: ['Capacity', facility.name, `${percent(facility.utilization)} utilization`], href: '/admin/facilities' })),
    ]
    return { ...base, title: 'Rule-based operational signals', summary: `${rows.length} signals from explicit rules.`, table: { columns: ['Rule', 'Record', 'Reason'], rows }, links: links('Open operational overview', '/admin'), note: 'Rules: maintenance status, geofence flag, missed collection, reduced/maintenance facility, or utilization at least 80%. These are demo flags, not predictive AI.' }
  }
  if (/maintenance|service/.test(q)) {
    const matches = fleet.filter((vehicle) => vehicle.status === 'maintenance')
    return { ...base, title: 'Vehicles requiring maintenance', summary: `${matches.length} of ${fleet.length} simulated vehicles have maintenance status.`, table: { columns: ['Vehicle', 'Base', 'Service due'], rows: matches.map((vehicle) => ({ cells: [vehicle.id, vehicle.facilityId, vehicle.serviceDue], href: `/admin/map?vehicle=${vehicle.id}` })) }, links: links('Open fleet directory', '/admin/fleet') }
  }
  if (/inactive|stopped|not moving/.test(q)) {
    const matches = fleet.filter((vehicle) => vehicle.status === 'stopped' || vehicle.status === 'maintenance')
    return { ...base, title: 'Inactive vehicles', summary: `${matches.length} vehicles are stopped or in maintenance in the current simulated snapshot.`, table: { columns: ['Vehicle', 'Status', 'Fuel'], rows: matches.map((vehicle) => ({ cells: [vehicle.id, vehicle.status, `${vehicle.fuelPercent}%`], href: `/admin/map?vehicle=${vehicle.id}` })) }, links: links('Open fleet directory', '/admin/fleet') }
  }
  if (/fleet|vehicle|truck/.test(q)) {
    const counts = ['moving', 'loading', 'stopped', 'maintenance'].map((status) => ({ cells: [status, String(fleet.filter((vehicle) => vehicle.status === status).length)] }))
    return { ...base, title: 'Fleet status', summary: `${metrics.activeVehicles} of ${fleet.length} simulated vehicles are active (moving or loading).`, table: { columns: ['Status', 'Vehicles'], rows: counts }, links: links('Open fleet directory', '/admin/fleet') }
  }
  if (/workforce|worker|staff|shift|personnel/.test(q)) {
    return { ...base, title: 'Workforce snapshot', summary: `${metrics.activeWorkers} of ${workers.length} fictional workers are on shift.`, table: { columns: ['Shift', 'Workers'], rows: ['on shift', 'break', 'off shift'].map((shift) => ({ cells: [shift, String(workers.filter((worker) => worker.shift === shift).length)] })) }, links: links('Open workforce roster', '/admin/workforce') }
  }
  if (/near capacity|capacity|utilization|facility|facilities/.test(q)) {
    const near = /near capacity/.test(q)
    const shown = near ? facilities.filter((facility) => facility.utilization >= 80) : facilities
    return { ...base, title: near ? 'Facilities near capacity' : 'Facility utilization', summary: near ? `${shown.length} of ${facilities.length} demo facilities are at or above the transparent 80% threshold.` : `Network utilization is ${percent(metrics.facilityUtilization)} against demo design capacity.`, table: { columns: ['Facility', 'Utilization', 'State'], rows: shown.map((facility) => ({ cells: [facility.name, percent(facility.utilization), facility.status], href: '/admin/facilities' })) }, links: links('Open facilities', '/admin/facilities'), note: 'Utilization = linked completed collection intake × intake share ÷ daily design capacity.' }
  }
  if (/recycl|recover|efficien|yield/.test(q)) {
    return { ...base, title: 'Recycling efficiency', summary: `Today’s simulated recovery yield is ${percent(metrics.recyclingEfficiency)} with ${tonnes(metrics.productionTonnes)} finished output.`, links: links('Open processing batches', '/admin/facilities'), note: 'Yield = output from completed batches ÷ intake of completed batches. In-progress batches are excluded from the denominator.' }
  }
  if (/product|inventory|stock|material/.test(q)) {
    const rows = state.products.map((product) => ({ cells: [product.name, product.category, tonnes(productInventory(state, product.id))], href: '/admin/products' }))
    return { ...base, title: 'Product inventory', summary: `${tonnes(state.products.reduce((sum, product) => sum + productInventory(state, product.id), 0))} calculated stock across ${state.products.length} demo products.`, table: { columns: ['Product', 'Class', 'Stock'], rows }, links: links('Open product ledger', '/admin/products'), note: 'Stock = opening balance + completed batch output + receipts − dispatches.' }
  }
  if (/waste|collect|tonne|volume/.test(q)) {
    return { ...base, title: `Collection · ${DEMO_DATE}`, summary: `${tonnes(metrics.collectedTonnes)} collected in ${today.filter((record) => record.status === 'completed').length} of ${today.length} scheduled demo circuits.`, table: { columns: ['State', 'Circuits'], rows: ['completed', 'scheduled', 'missed'].map((status) => ({ cells: [status, String(today.filter((record) => record.status === status).length)] })) }, links: links('Open collection ledger', '/admin/collection') }
  }
  return { title: 'Question outside this demo', summary: 'I can answer questions about the simulated fleet, workforce, collection, facilities, recycling, products, anomalies and daily or weekly summaries. Please choose a suggested question or ask about those records.', source, supported: false }
}

export const localOperationsProvider: AiOperationsProvider = { async answer(question, state) { return answerOperations(question, state) } }
