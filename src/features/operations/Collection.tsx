import { Save } from 'lucide-react'
import { useState } from 'react'
import { DEMO_DATE, type CollectionRecord } from '../../lib/data/operations'
import { collectionTotals } from '../../lib/data/operationsSelectors'
import { useOperationsStore } from '../../lib/store/operations'
import { actionClass, DataTable, DetailDrawer, DetailRow, inputClass, MetricRail, ModuleBar, SearchField, StatusPill, type Column } from './Primitives'

function CollectionEditor({ record, save }: { record: CollectionRecord; save: (patch: Pick<CollectionRecord, 'weightTonnes' | 'volumeM3' | 'status'>) => void }) {
  const [weight, setWeight] = useState(String(record.weightTonnes))
  const [volume, setVolume] = useState(String(record.volumeM3))
  const [status, setStatus] = useState(record.status)
  return <form className="mt-7 space-y-3 border-t border-white/10 pt-5" onSubmit={(event) => { event.preventDefault(); if (Number(weight) < 0 || Number(volume) < 0) return; save({ weightTonnes: Number(weight), volumeM3: Number(volume), status }) }}><h3 className="text-sm font-semibold">Edit local demo record</h3><label className="block text-[11px] text-[#9bb09e]">Weight · tonnes<input aria-label="Edit weight tonnes" required type="number" min="0" step="0.1" value={weight} onChange={(event) => setWeight(event.target.value)} className={`${inputClass} mt-1 w-full`} /></label><label className="block text-[11px] text-[#9bb09e]">Volume · m³<input aria-label="Edit volume cubic meters" required type="number" min="0" step="0.1" value={volume} onChange={(event) => setVolume(event.target.value)} className={`${inputClass} mt-1 w-full`} /></label><label className="block text-[11px] text-[#9bb09e]">State<select aria-label="Edit collection status" value={status} onChange={(event) => setStatus(event.target.value as CollectionRecord['status'])} className={`${inputClass} mt-1 w-full`}><option value="completed">Completed</option><option value="scheduled">Scheduled</option><option value="missed">Missed</option></select></label><button type="submit" className={actionClass}><Save size={14} /> Save record</button></form>
}

export default function Collection() {
  const state = useOperationsStore()
  const [query, setQuery] = useState('')
  const [status, setStatus] = useState('all')
  const [category, setCategory] = useState('all')
  const [date, setDate] = useState(DEMO_DATE)
  const [selectedId, setSelectedId] = useState<string | null>(null)
  const records = state.collections.filter((record) => record.date === date)
  const totals = collectionTotals(records)
  const selected = state.collections.find((record) => record.id === selectedId)
  const filtered = records.filter((record) => (status === 'all' || record.status === status) && (category === 'all' || record.category === category) && `${record.id} ${record.vehicleId} ${record.zoneId} ${record.category}`.toLowerCase().includes(query.toLowerCase()))
  const columns: Column<CollectionRecord>[] = [
    { key: 'id', title: 'Record', sort: (row) => row.id, render: (row) => <span className="font-semibold text-white">{row.id}</span> },
    { key: 'schedule', title: 'Schedule', sort: (row) => row.scheduledAt, render: (row) => row.scheduledAt.replace('T', ' · ') },
    { key: 'location', title: 'Demo location', sort: (row) => row.zoneId, render: (row) => `${row.zoneId} / ${row.facilityId}` },
    { key: 'category', title: 'Waste stream', sort: (row) => row.category, render: (row) => row.category },
    { key: 'weight', title: 'Weight', sort: (row) => row.weightTonnes, render: (row) => `${row.weightTonnes.toFixed(1)} t` },
    { key: 'volume', title: 'Volume', sort: (row) => row.volumeM3, render: (row) => `${row.volumeM3.toFixed(1)} m³` },
    { key: 'status', title: 'Status', sort: (row) => row.status, render: (row) => <StatusPill value={row.status} /> },
  ]
  return <div className="space-y-5"><ModuleBar eyebrow="Waste collection" title="Collection ledger" note="Scheduled demo circuits, categories, loads and disposition; no real pickup addresses" />
    <MetricRail items={[{ label: 'Planned circuits', value: String(totals.planned) }, { label: 'Completed', value: String(totals.completed) }, { label: 'Collected mass', value: totals.tonnes.toFixed(1), unit: 't' }, { label: 'Schedule efficiency', value: (totals.planned ? totals.completed / totals.planned * 100 : 0).toFixed(0), unit: '%' }]} />
    <div className="flex flex-wrap gap-3"><SearchField value={query} onChange={setQuery} placeholder="Search record, truck or zone" /><input aria-label="Collection date" type="date" min="2026-11-19" max={DEMO_DATE} value={date} onChange={(event) => setDate(event.target.value)} className={inputClass} /><select aria-label="Filter collection status" value={status} onChange={(event) => setStatus(event.target.value)} className={inputClass}><option value="all">All states</option><option value="completed">Completed</option><option value="scheduled">Scheduled</option><option value="missed">Missed</option></select><select aria-label="Filter waste category" value={category} onChange={(event) => setCategory(event.target.value)} className={inputClass}><option value="all">All streams</option>{['Mixed municipal', 'Paper', 'Plastic', 'Glass', 'Organic', 'Metal'].map((item) => <option key={item}>{item}</option>)}</select></div>
    <DataTable rows={filtered} columns={columns} rowKey={(row) => row.id} onRow={(row) => setSelectedId(row.id)} />
    {selected && <DetailDrawer title={selected.id} subtitle="Collection record" onClose={() => setSelectedId(null)}><StatusPill value={selected.status} /><div className="mt-5"><DetailRow label="Waste stream" value={selected.category} /><DetailRow label="Scheduled" value={selected.scheduledAt.replace('T', ' · ')} /><DetailRow label="Location" value={`${selected.zoneId} · simulated sector`} /><DetailRow label="Destination" value={state.facilities.find((item) => item.id === selected.facilityId)?.name ?? selected.facilityId} /><DetailRow label="Assigned truck" value={selected.vehicleId} /><DetailRow label="Mass / volume" value={`${selected.weightTonnes.toFixed(1)} t / ${selected.volumeM3.toFixed(1)} m³`} /></div><CollectionEditor key={selected.id} record={selected} save={(patch) => state.editCollection(selected.id, patch)} /></DetailDrawer>}
  </div>
}
