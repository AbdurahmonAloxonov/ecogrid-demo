import { MapPin, Plus } from 'lucide-react'
import { useState } from 'react'
import { Link } from 'react-router-dom'
import { DEMO_DATE } from '../../lib/data/operations'
import { fleetViews, type VehicleView } from '../../lib/data/operationsSelectors'
import { useOperationsStore } from '../../lib/store/operations'
import { actionClass, DataTable, DetailDrawer, DetailRow, inputClass, MetricRail, ModuleBar, SearchField, StatusPill, type Column } from './Primitives'

export default function Fleet() {
  const state = useOperationsStore()
  const fleet = fleetViews(state)
  const [query, setQuery] = useState('')
  const [status, setStatus] = useState('all')
  const [selectedId, setSelectedId] = useState<string | null>(null)
  const [action, setAction] = useState('Inspection')
  const [note, setNote] = useState('')
  const selected = fleet.find((vehicle) => vehicle.id === selectedId)
  const filtered = fleet.filter((vehicle) => (status === 'all' || vehicle.status === status) && `${vehicle.id} ${vehicle.kind} ${vehicle.facilityId}`.toLowerCase().includes(query.toLowerCase()))
  const columns: Column<VehicleView>[] = [
    { key: 'id', title: 'Vehicle', sort: (row) => row.id, render: (row) => <span className="font-semibold text-white">{row.id}<span className="ml-2 font-normal text-[#859b89]">{row.kind}</span></span> },
    { key: 'status', title: 'Status', sort: (row) => row.status, render: (row) => <StatusPill value={row.status} /> },
    { key: 'speed', title: 'Speed', sort: (row) => row.speedKph, render: (row) => `${row.speedKph} km/h` },
    { key: 'fuel', title: 'Fuel', sort: (row) => row.fuelPercent, render: (row) => `${row.fuelPercent}%` },
    { key: 'load', title: 'Waste load', sort: (row) => row.loadPercent, render: (row) => `${row.loadPercent}%` },
    { key: 'facility', title: 'Base', sort: (row) => row.facilityId, render: (row) => state.facilities.find((facility) => facility.id === row.facilityId)?.name ?? row.facilityId },
  ]
  const usedPercent = selected ? Math.max(0, 91 - (Number(selected.id.slice(-3)) - 1) % 12 * 3 - selected.fuelPercent) : 0

  return <div className="space-y-5"><ModuleBar eyebrow="Fleet management" title="Vehicle directory" note="Thirty fictional fleet units · map telemetry overrides the deterministic baseline when loaded" action={<Link to="/admin/map" className={actionClass}><MapPin size={14} /> Open command map</Link>} />
    <MetricRail items={[{ label: 'Fleet units', value: String(fleet.length) }, { label: 'Moving', value: String(fleet.filter((item) => item.status === 'moving').length) }, { label: 'Loading', value: String(fleet.filter((item) => item.status === 'loading').length) }, { label: 'Maintenance', value: String(fleet.filter((item) => item.status === 'maintenance').length) }]} />
    <div className="flex flex-wrap items-center gap-3"><SearchField value={query} onChange={setQuery} placeholder="Search vehicle, type or base" /><select aria-label="Filter vehicle status" value={status} onChange={(event) => setStatus(event.target.value)} className={inputClass}><option value="all">All statuses</option>{['moving', 'stopped', 'loading', 'maintenance'].map((item) => <option key={item}>{item}</option>)}</select><span className="text-[11px] text-[#819a86]">Telemetry: {state.tracking ? `map playback ${Math.floor(state.tracking.timeSeconds)} s` : 'baseline until map opens'}</span></div>
    <DataTable rows={filtered} columns={columns} rowKey={(row) => row.id} onRow={(row) => setSelectedId(row.id)} />
    {selected && <DetailDrawer title={selected.id} subtitle="Vehicle dossier" onClose={() => setSelectedId(null)}><div className="flex items-center justify-between"><StatusPill value={selected.status} /><Link to={`/admin/map?vehicle=${selected.id}`} className={actionClass}><MapPin size={14} /> Locate on 3D map</Link></div><div className="mt-5"><DetailRow label="Class / capacity" value={`${selected.kind} · ${selected.capacityTonnes} t`} /><DetailRow label="Speed" value={`${selected.speedKph} km/h`} /><DetailRow label="Fuel remaining" value={`${selected.fuelPercent}%`} /><DetailRow label="Fuel consumed in playback" value={state.tracking ? `${usedPercent} percentage points` : 'Awaiting map telemetry'} /><DetailRow label="Waste load" value={`${selected.loadPercent}%`} /><DetailRow label="GPS" value={selected.position ? `${selected.position[1].toFixed(5)}, ${selected.position[0].toFixed(5)}` : 'Available after map loads'} /><DetailRow label="Service due" value={selected.serviceDue} /><DetailRow label="Assigned base" value={state.facilities.find((item) => item.id === selected.facilityId)?.name ?? selected.facilityId} /></div><h3 className="mt-7 text-sm font-semibold">Maintenance history</h3><div className="mt-2 space-y-2">{state.maintenance.filter((record) => record.vehicleId === selected.id).map((record) => <div key={record.id} className="rounded border border-white/10 bg-white/[.035] p-3 text-xs"><div className="flex justify-between"><strong>{record.action}</strong><span className="text-[#90a492]">{record.date}</span></div><p className="mt-1 text-[#a9bbac]">{record.note}</p></div>)}{!state.maintenance.some((record) => record.vehicleId === selected.id) && <p className="text-xs text-[#8ca18f]">No demo service record for this unit.</p>}</div><form className="mt-5 space-y-2 border-t border-white/10 pt-4" onSubmit={(event) => { event.preventDefault(); if (!note.trim()) return; state.addMaintenance({ vehicleId: selected.id, date: DEMO_DATE, action: action.trim() || 'Inspection', note: note.trim() }); setNote('') }}><p className="text-xs font-semibold">Log local demo service</p><input aria-label="Maintenance action" value={action} onChange={(event) => setAction(event.target.value)} className={`${inputClass} w-full`} /><textarea aria-label="Maintenance note" required value={note} onChange={(event) => setNote(event.target.value)} placeholder="Service note" className={`${inputClass} min-h-20 w-full`} /><button type="submit" className={actionClass}><Plus size={14} /> Add record</button></form></DetailDrawer>}
  </div>
}
