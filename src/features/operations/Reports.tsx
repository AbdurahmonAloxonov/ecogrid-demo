import { Download, Printer } from 'lucide-react'
import { useState } from 'react'
import { DEMO_DATE } from '../../lib/data/operations'
import { batchInput, batchOutput, collectionTotals, dailyMetrics, trendRows } from '../../lib/data/operationsSelectors'
import { useOperationsStore } from '../../lib/store/operations'
import { MaterialChart } from './MaterialChart'
import { actionClass, DataTable, inputClass, MetricRail, ModuleBar, panelClass, type Column } from './Primitives'

type TrendRow = ReturnType<typeof trendRows>[number]

export default function Reports() {
  const state = useOperationsStore()
  const [start, setStart] = useState('2026-11-19')
  const [end, setEnd] = useState(DEMO_DATE)
  const valid = start <= end
  const rows = valid ? trendRows(state, start, end) : []
  const collections = valid ? state.collections.filter((record) => record.date >= start && record.date <= end) : []
  const batches = valid ? state.batches.filter((batch) => batch.date >= start && batch.date <= end) : []
  const totals = collectionTotals(collections)
  const input = batches.filter((batch) => batch.stage === 'complete').reduce((sum, batch) => sum + batchInput(state, batch), 0)
  const output = batches.reduce((sum, batch) => sum + batchOutput(state, batch), 0)
  const snapshotMetrics = dailyMetrics(state)
  const chartMax = Math.max(1, ...rows.map((row) => row.collected))
  const printLine = (key: 'collected' | 'processed' | 'produced') => rows.map((row, index) => `${40 + index * 540 / Math.max(1, rows.length - 1)},${150 - row[key] / chartMax * 120}`).join(' ')
  const columns: Column<TrendRow>[] = [
    { key: 'date', title: 'Date', sort: (row) => row.date, render: (row) => <span className="font-semibold text-white">{row.date}</span> },
    { key: 'collected', title: 'Collected', sort: (row) => row.collected, render: (row) => `${row.collected.toFixed(1)} t` },
    { key: 'processed', title: 'Processed', sort: (row) => row.processed, render: (row) => `${row.processed.toFixed(1)} t` },
    { key: 'produced', title: 'Produced', sort: (row) => row.produced, render: (row) => `${row.produced.toFixed(1)} t` },
  ]
  const exportCsv = () => {
    const header = 'date,record_id,vehicle_id,facility_id,zone_id,category,status,weight_tonnes,volume_m3'
    const csv = [header, ...collections.map((record) => [record.date, record.id, record.vehicleId, record.facilityId, record.zoneId, `"${record.category}"`, record.status, record.weightTonnes, record.volumeM3].join(','))].join('\n')
    const url = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8' }))
    const link = document.createElement('a')
    link.href = url
    link.download = `ecogrid-demo-report-${start}-${end}.csv`
    link.click()
    setTimeout(() => URL.revokeObjectURL(url), 1000)
  }
  return <div className="report-print space-y-5"><ModuleBar eyebrow="Reporting" title="Operational report center" note={`SIMULATED · ${start} through ${end} · local demo records only`} action={<div className="flex gap-2"><button type="button" onClick={exportCsv} disabled={!valid || !collections.length} className={`${actionClass} disabled:opacity-40`}><Download size={14} /> Export CSV</button><button type="button" onClick={() => window.print()} disabled={!valid} className={`${actionClass} disabled:opacity-40`}><Printer size={14} /> Print report</button></div>} />
    <div className={`report-controls ${panelClass} flex flex-wrap items-end gap-4 px-5 py-4`}><label className="text-[11px] text-[#9bb09e]">From<input aria-label="Report start date" type="date" min="2026-11-19" max={DEMO_DATE} value={start} onChange={(event) => setStart(event.target.value)} className={`${inputClass} mt-1 block`} /></label><label className="text-[11px] text-[#9bb09e]">Through<input aria-label="Report end date" type="date" min="2026-11-19" max={DEMO_DATE} value={end} onChange={(event) => setEnd(event.target.value)} className={`${inputClass} mt-1 block`} /></label><span className="pb-2 text-xs text-[#8ca390]">{valid ? `${rows.length} daily periods · ${collections.length} collection records` : 'Start date must precede end date'}</span></div>
    <MetricRail items={[{ label: 'Collected mass', value: totals.tonnes.toFixed(1), unit: 't' }, { label: 'Schedule completion', value: (totals.planned ? totals.completed / totals.planned * 100 : 0).toFixed(1), unit: '%' }, { label: 'Recovered output', value: output.toFixed(1), unit: 't' }, { label: 'Recovery yield', value: (input ? output / input * 100 : 0).toFixed(1), unit: '%' }]} />
    <section><p className="mb-2 text-[10px] font-bold uppercase tracking-[.18em] text-emerald-400">Current simulated snapshot · separate from date-filtered history</p><MetricRail items={[{ label: 'Active vehicles', value: String(snapshotMetrics.activeVehicles), unit: `/ ${state.vehicles.length}` }, { label: 'Workers on shift', value: String(snapshotMetrics.activeWorkers), unit: `/ ${state.workers.length}` }, { label: 'Snapshot source', value: state.tracking ? 'Map playback' : 'Demo baseline' }]} /></section>
    <section className={`${panelClass} p-5`}><p className="text-[10px] font-bold uppercase tracking-[.18em] text-emerald-400">Historical operations / simulated</p><h3 className="mt-1 text-base font-semibold">Material flow by day</h3><div className="report-chart-screen mt-5"><MaterialChart rows={rows} height={300} /></div><svg className="report-chart-print" viewBox="0 0 600 180" role="img" aria-label="Printable collection, processing and production trend"><line x1="40" y1="150" x2="580" y2="150" stroke="#888" strokeWidth="1" /><line x1="40" y1="30" x2="40" y2="150" stroke="#888" strokeWidth="1" /><polyline points={printLine('collected')} fill="none" stroke="#16844b" strokeWidth="2.5" /><polyline points={printLine('processed')} fill="none" stroke="#666" strokeWidth="2" /><polyline points={printLine('produced')} fill="none" stroke="#b27820" strokeWidth="2" /><text x="40" y="170" fontSize="10">{start}</text><text x="490" y="170" fontSize="10">{end}</text></svg><div className="report-chart-print text-[10px]">● Collected ● Processed ● Produced</div></section>
    <section><div className="mb-3"><p className="text-[10px] font-bold uppercase tracking-[.18em] text-emerald-400">Daily register</p><h3 className="mt-1 text-base font-semibold">Calculated report rows</h3></div><div className="report-table-head-print"><span>Date</span><span>Collected</span><span>Processed</span><span>Produced</span></div><DataTable rows={rows} columns={columns} rowKey={(row) => row.date} pageSize={14} /></section>
  </div>
}
