import { useState } from 'react'
import { batchInput, batchOutput, facilitySummary } from '../../lib/data/operationsSelectors'
import type { FacilityRecord, ProcessingBatch } from '../../lib/data/operations'
import { useOperationsStore } from '../../lib/store/operations'
import { DataTable, DetailDrawer, DetailRow, inputClass, MetricRail, ModuleBar, panelClass, StatusPill, type Column } from './Primitives'

export default function Facilities() {
  const state = useOperationsStore()
  const [selectedId, setSelectedId] = useState<string | null>(null)
  const selected = state.facilities.find((facility) => facility.id === selectedId)
  const facilityColumns: Column<FacilityRecord>[] = [
    { key: 'name', title: 'Demo facility', sort: (row) => row.name, render: (row) => <span className="font-semibold text-white">{row.name}</span> },
    { key: 'status', title: 'Status', sort: (row) => row.status, render: (row) => <StatusPill value={row.status} /> },
    { key: 'capacity', title: 'Daily capacity', sort: (row) => row.capacityTonnesDay, render: (row) => `${row.capacityTonnesDay} t` },
    { key: 'incoming', title: 'Incoming today', sort: (row) => facilitySummary(state, row.id).incoming, render: (row) => `${facilitySummary(state, row.id).incoming.toFixed(1)} t` },
    { key: 'utilization', title: 'Utilization', sort: (row) => facilitySummary(state, row.id).utilization, render: (row) => `${facilitySummary(state, row.id).utilization.toFixed(0)}%` },
    { key: 'yield', title: 'Recovery yield', sort: (row) => facilitySummary(state, row.id).efficiency, render: (row) => `${facilitySummary(state, row.id).efficiency.toFixed(0)}%` },
  ]
  const batchColumns: Column<ProcessingBatch>[] = [
    { key: 'id', title: 'Batch', sort: (row) => row.id, render: (row) => <span className="font-medium text-white">{row.id}</span> },
    { key: 'date', title: 'Date', sort: (row) => row.date, render: (row) => row.date },
    { key: 'source', title: 'Collection', sort: (row) => row.collectionId, render: (row) => row.collectionId },
    { key: 'input', title: 'Input', sort: (row) => batchInput(state, row), render: (row) => `${batchInput(state, row).toFixed(1)} t` },
    { key: 'output', title: 'Output', sort: (row) => batchOutput(state, row), render: (row) => `${batchOutput(state, row).toFixed(1)} t` },
    { key: 'stage', title: 'Stage', sort: (row) => row.stage, render: (row) => <StatusPill value={row.stage} /> },
  ]
  const today = state.facilities.map((facility) => facilitySummary(state, facility.id))
  return <div className="space-y-5"><ModuleBar eyebrow="Recycling facilities" title="Processing network" note="Capacity, intake and output derive from linked collection and batch records" />
    <MetricRail items={[{ label: 'Demo facilities', value: String(state.facilities.length) }, { label: 'Daily design capacity', value: state.facilities.reduce((sum, item) => sum + item.capacityTonnesDay, 0).toFixed(0), unit: 't' }, { label: 'Incoming today', value: today.reduce((sum, item) => sum + item.incoming, 0).toFixed(1), unit: 't' }, { label: 'Recovered output', value: today.reduce((sum, item) => sum + item.output, 0).toFixed(1), unit: 't' }]} />
    <DataTable rows={state.facilities} columns={facilityColumns} rowKey={(row) => row.id} onRow={(row) => setSelectedId(row.id)} pageSize={5} />
    <section className={panelClass}><div className="border-b border-white/10 px-5 py-4"><p className="text-[10px] font-bold uppercase tracking-[.16em] text-emerald-400">Production flow / simulated</p><h3 className="mt-1 text-base font-semibold">Processing batches</h3></div><DataTable rows={state.batches} columns={batchColumns} rowKey={(row) => row.id} pageSize={8} /></section>
    {selected && <DetailDrawer title={selected.name} subtitle="Facility dossier" onClose={() => setSelectedId(null)}><StatusPill value={selected.status} /><div className="mt-5"><DetailRow label="Daily capacity" value={`${selected.capacityTonnesDay} t`} /><DetailRow label="Incoming today" value={`${facilitySummary(state, selected.id).incoming.toFixed(1)} t`} /><DetailRow label="Recovered output" value={`${facilitySummary(state, selected.id).output.toFixed(1)} t`} /><DetailRow label="Utilization" value={`${facilitySummary(state, selected.id).utilization.toFixed(0)}%`} /><DetailRow label="Production efficiency" value={`${facilitySummary(state, selected.id).efficiency.toFixed(0)}%`} /><DetailRow label="Active batches" value={facilitySummary(state, selected.id).batches} /></div><h3 className="mt-7 text-sm font-semibold">Processing stages</h3><ol className="mt-3 border-l border-emerald-400/35 pl-4 text-xs text-[#b8cabb]">{selected.stages.map((stage) => <li key={stage} className="relative pb-4 before:absolute before:-left-[21px] before:top-1 before:size-2 before:rounded-full before:bg-emerald-400 last:pb-0">{stage}</li>)}</ol><label className="mt-7 block border-t border-white/10 pt-5 text-[11px] text-[#9bb09e]">Demo operating state<select aria-label="Edit facility status" value={selected.status} onChange={(event) => state.editFacilityStatus(selected.id, event.target.value as FacilityRecord['status'])} className={`${inputClass} mt-1 w-full`}><option value="operational">Operational</option><option value="reduced">Reduced</option><option value="maintenance">Maintenance</option></select></label><h3 className="mt-6 text-sm font-semibold">Current batches</h3><div className="mt-2 space-y-2">{state.batches.filter((batch) => batch.facilityId === selected.id && batch.date === '2026-12-02').map((batch) => <label key={batch.id} className="flex items-center justify-between gap-2 text-xs"><span>{batch.id} · {batch.collectionId}</span><select aria-label={`Edit ${batch.id} stage`} value={batch.stage} onChange={(event) => state.editBatchStage(batch.id, event.target.value as ProcessingBatch['stage'])} className={inputClass}><option value="sorting">Sorting</option><option value="washing">Washing</option><option value="reprocessing">Reprocessing</option><option value="complete">Complete</option></select></label>)}</div></DetailDrawer>}
  </div>
}
