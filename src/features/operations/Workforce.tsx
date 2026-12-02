import { MapPin, Save } from 'lucide-react'
import { useState } from 'react'
import { Link } from 'react-router-dom'
import type { ShiftStatus } from '../../lib/data/tracking'
import { workforceViews, type WorkerView } from '../../lib/data/operationsSelectors'
import { useOperationsStore } from '../../lib/store/operations'
import { actionClass, DataTable, DetailDrawer, DetailRow, inputClass, MetricRail, ModuleBar, SearchField, StatusPill, type Column } from './Primitives'

export default function Workforce() {
  const state = useOperationsStore()
  const workers = workforceViews(state)
  const [query, setQuery] = useState('')
  const [shiftFilter, setShiftFilter] = useState('all')
  const [selectedId, setSelectedId] = useState<string | null>(null)
  const selected = workers.find((worker) => worker.id === selectedId)
  const filtered = workers.filter((worker) => (shiftFilter === 'all' || worker.shift === shiftFilter) && `${worker.name} ${worker.id} ${worker.role} ${worker.facilityId}`.toLowerCase().includes(query.toLowerCase()))
  const columns: Column<WorkerView>[] = [
    { key: 'name', title: 'Fictional employee', sort: (row) => row.name, render: (row) => <span className="font-semibold text-white">{row.name}<span className="ml-2 font-normal text-[#839888]">{row.id}</span></span> },
    { key: 'role', title: 'Role', sort: (row) => row.role, render: (row) => row.role },
    { key: 'shift', title: 'Shift', sort: (row) => row.shift, render: (row) => <StatusPill value={row.shift} /> },
    { key: 'facility', title: 'Assignment', sort: (row) => row.facilityId, render: (row) => state.facilities.find((facility) => facility.id === row.facilityId)?.name ?? row.facilityId },
    { key: 'vehicle', title: 'Vehicle', sort: (row) => row.assignedVehicleId ?? '', render: (row) => row.assignedVehicleId ?? '—' },
  ]
  return <div className="space-y-5"><ModuleBar eyebrow="Workforce management" title="People & shifts" note="All identities are fictional; shift and assignment edits are local to this browser session" />
    <MetricRail items={[{ label: 'Personnel', value: String(workers.length) }, { label: 'On shift', value: String(workers.filter((item) => item.shift === 'on shift').length) }, { label: 'On break', value: String(workers.filter((item) => item.shift === 'break').length) }, { label: 'Assigned vehicles', value: String(workers.filter((item) => item.assignedVehicleId).length) }]} />
    <div className="flex flex-wrap gap-3"><SearchField value={query} onChange={setQuery} placeholder="Search employee, role or base" /><select aria-label="Filter worker shift" value={shiftFilter} onChange={(event) => setShiftFilter(event.target.value)} className={inputClass}><option value="all">All shifts</option><option value="on shift">On shift</option><option value="break">Break</option><option value="off shift">Off shift</option></select></div>
    <DataTable rows={filtered} columns={columns} rowKey={(row) => row.id} onRow={(row) => setSelectedId(row.id)} />
    {selected && <DetailDrawer title={selected.name} subtitle={`Fictional employee · ${selected.id}`} onClose={() => setSelectedId(null)}><div className="flex items-center justify-between"><StatusPill value={selected.shift} /><Link to={`/admin/map?worker=${selected.id}`} className={actionClass}><MapPin size={14} /> Locate on map</Link></div><div className="mt-5"><DetailRow label="Role" value={selected.role} /><DetailRow label="Employee ID" value={selected.id} /><DetailRow label="Current shift" value={selected.shift} /><DetailRow label="Assigned vehicle" value={selected.assignedVehicleId ?? 'Unassigned'} /><DetailRow label="Facility" value={state.facilities.find((item) => item.id === selected.facilityId)?.name ?? selected.facilityId} /><DetailRow label="Map position" value={selected.position ? `${selected.position[1].toFixed(5)}, ${selected.position[0].toFixed(5)}` : 'Available after map loads'} /></div><div className="mt-7 space-y-3 border-t border-white/10 pt-5"><h3 className="text-sm font-semibold">Manage local assignment</h3><label className="block text-[11px] text-[#9bb09e]">Shift<select aria-label="Edit shift" value={selected.shift} onChange={(event) => state.editWorker(selected.id, { shift: event.target.value as ShiftStatus })} className={`${inputClass} mt-1 w-full`}><option value="on shift">On shift</option><option value="break">Break</option><option value="off shift">Off shift</option></select></label><label className="block text-[11px] text-[#9bb09e]">Facility<select aria-label="Edit facility assignment" value={selected.facilityId} onChange={(event) => state.editWorker(selected.id, { facilityId: event.target.value })} className={`${inputClass} mt-1 w-full`}>{state.facilities.map((facility) => <option key={facility.id} value={facility.id}>{facility.name}</option>)}</select></label><label className="block text-[11px] text-[#9bb09e]">Vehicle<select aria-label="Edit vehicle assignment" value={selected.assignedVehicleId ?? ''} onChange={(event) => state.editWorker(selected.id, { assignedVehicleId: event.target.value || null })} className={`${inputClass} mt-1 w-full`}><option value="">Unassigned</option>{state.vehicles.map((vehicle) => <option key={vehicle.id} value={vehicle.id}>{vehicle.id}</option>)}</select></label><p className="flex items-center gap-2 text-[11px] text-emerald-300"><Save size={13} /> Changes apply immediately to the demo store and map view.</p></div></DetailDrawer>}
  </div>
}
