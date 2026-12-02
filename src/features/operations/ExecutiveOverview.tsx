import { ArrowUpRight, MapPin } from 'lucide-react'
import { useState } from 'react'
import { Link } from 'react-router-dom'
import { DEMO_DATE } from '../../lib/data/operations'
import { dailyMetrics, fleetViews, trendRows } from '../../lib/data/operationsSelectors'
import { useOperationsStore } from '../../lib/store/operations'
import { MaterialChart } from './MaterialChart'
import { actionClass, DataTable, MetricRail, ModuleBar, panelClass, StatusPill, type Column } from './Primitives'
import type { VehicleView } from '../../lib/data/operationsSelectors'

export default function ExecutiveOverview() {
  const state = useOperationsStore()
  const [period, setPeriod] = useState<7 | 14>(14)
  const metrics = dailyMetrics(state)
  const fleet = fleetViews(state)
  const dates = [...new Set(state.collections.map((record) => record.date))].sort()
  const chart = trendRows(state, dates[Math.max(0, dates.length - period)] ?? DEMO_DATE, DEMO_DATE)
  const alerts = [
    ...state.facilities.filter((facility) => facility.status !== 'operational').map((facility) => `${facility.name} · ${facility.status} operating state`),
    ...state.collections.filter((record) => record.date === DEMO_DATE && record.status === 'missed').map((record) => `${record.id} · missed collection`),
    ...fleet.filter((vehicle) => vehicle.outsideGeofence).map((vehicle) => `${vehicle.id} · outside simulated sector`),
  ]
  const columns: Column<VehicleView>[] = [
    { key: 'id', title: 'Unit', sort: (row) => row.id, render: (row) => <Link to={`/admin/map?vehicle=${row.id}`} className="font-semibold text-emerald-300 hover:underline">{row.id}</Link> },
    { key: 'state', title: 'State', sort: (row) => row.status, render: (row) => <StatusPill value={row.status} /> },
    { key: 'speed', title: 'Speed', sort: (row) => row.speedKph, render: (row) => `${row.speedKph} km/h` },
    { key: 'fuel', title: 'Fuel', sort: (row) => row.fuelPercent, render: (row) => `${row.fuelPercent}%` },
    { key: 'load', title: 'Load', sort: (row) => row.loadPercent, render: (row) => `${row.loadPercent}%` },
  ]
  return <div className="space-y-5"><ModuleBar eyebrow="Executive overview" title="Operations at a glance" note={`As of ${DEMO_DATE} · ${state.tracking ? 'last map playback snapshot' : 'deterministic telemetry baseline'} · all figures simulated`} action={<Link to="/admin/map" className={actionClass}><MapPin size={14} /> Open command map</Link>} />
    <MetricRail items={[{ label: 'Active vehicles', value: String(metrics.activeVehicles), unit: `/ ${fleet.length}` }, { label: 'Workers on shift', value: String(metrics.activeWorkers), unit: `/ ${state.workers.length}` }, { label: 'Collected today', value: metrics.collectedTonnes.toFixed(1), unit: 't' }, { label: 'Recycling efficiency', value: metrics.recyclingEfficiency.toFixed(1), unit: '%' }]} />
    <div className={`${panelClass} grid gap-0 divide-y divide-white/10 sm:grid-cols-3 sm:divide-y-0`}><div className="px-5 py-4 sm:border-r sm:border-white/10"><p className="text-[10px] uppercase tracking-[.14em] text-[#91a793]">Facility utilization</p><p className="mt-1 text-xl font-semibold">{metrics.facilityUtilization.toFixed(1)}%</p></div><div className="px-5 py-4 sm:border-r sm:border-white/10"><p className="text-[10px] uppercase tracking-[.14em] text-[#91a793]">Production volume</p><p className="mt-1 text-xl font-semibold">{metrics.productionTonnes.toFixed(1)} t</p></div><div className="px-5 py-4"><p className="text-[10px] uppercase tracking-[.14em] text-[#91a793]">Operational alerts</p><p className={`mt-1 text-xl font-semibold ${metrics.alerts ? 'text-amber-300' : ''}`}>{metrics.alerts}</p></div></div>
    <div className="grid gap-5 xl:grid-cols-[1.65fr_1fr]"><section className={`${panelClass} min-w-0 p-5`}><div className="flex flex-wrap items-start justify-between gap-3"><div><p className="text-[10px] font-bold uppercase tracking-[.18em] text-emerald-400">Material intelligence</p><h3 className="mt-1 text-base font-semibold">Collection → recovery → production</h3><p className="mt-1 text-xs text-[#8ea590]">Daily tonnes calculated from collection and batch records</p></div><div className="flex rounded border border-white/10 p-0.5 text-[11px]">{([7, 14] as const).map((days) => <button key={days} type="button" onClick={() => setPeriod(days)} className={`rounded px-2.5 py-1 ${period === days ? 'bg-emerald-400 text-[#10231a]' : 'text-[#9cb19f]'}`}>{days} days</button>)}</div></div><div className="mt-5"><MaterialChart rows={chart} /></div></section><section className={`${panelClass} p-5`}><p className="text-[10px] font-bold uppercase tracking-[.18em] text-emerald-400">Attention register</p><h3 className="mt-1 text-base font-semibold">Operational signals</h3><p className="mt-1 text-xs text-[#8ea590]">Derived from facilities, collections and map geofences</p><div className="mt-5 divide-y divide-white/10">{alerts.slice(0, 7).map((message) => <p key={message} className="flex gap-2 py-3 text-xs text-[#cedbcf]"><span className="mt-1 size-1.5 shrink-0 rounded-full bg-amber-300" />{message}</p>)}{alerts.length === 0 && <p className="py-5 text-xs text-[#8da18f]">No alerts in this simulated snapshot.</p>}</div><Link to="/admin/reports" className="mt-4 inline-flex items-center gap-1 text-xs text-emerald-300">Open report center <ArrowUpRight size={14} /></Link></section></div>
    <section><div className="mb-3 flex items-center justify-between"><div><p className="text-[10px] font-bold uppercase tracking-[.18em] text-emerald-400">Field telemetry</p><h3 className="mt-1 text-base font-semibold">Fleet overview</h3></div><Link to="/admin/fleet" className="inline-flex items-center gap-1 text-xs text-emerald-300">Full directory <ArrowUpRight size={14} /></Link></div><DataTable rows={fleet} columns={columns} rowKey={(row) => row.id} pageSize={8} /></section>
  </div>
}
