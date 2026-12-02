import { ChevronDown, ChevronUp, Crosshair, Pause, Play, Search, SlidersHorizontal, X } from 'lucide-react'
import { useMemo, useState } from 'react'
import type { TrackingSnapshot, VehicleStatus } from '../../lib/data/tracking'
import { SIMULATION_DURATION } from './simulation'
import type { TrackingLayers } from './mapLayers'

interface Props {
  snapshot: TrackingSnapshot
  selectedId: string | null
  onSelect: (id: string | null) => void
  layers: TrackingLayers
  onLayers: (layers: TrackingLayers) => void
  paused: boolean
  onPaused: (paused: boolean) => void
  speed: number
  onSpeed: (speed: number) => void
  onSeek: (seconds: number) => void
  following: boolean
  onFollow: (following: boolean) => void
}

const statusColors: Record<VehicleStatus, string> = { moving: 'text-emerald-300', stopped: 'text-slate-300', loading: 'text-amber-300', maintenance: 'text-rose-300' }
const timeLabel = (seconds: number) => `${String(Math.floor(seconds / 60)).padStart(2, '0')}:${String(Math.floor(seconds % 60)).padStart(2, '0')}`

export function TrackingConsole({ snapshot, selectedId, onSelect, layers, onLayers, paused, onPaused, speed, onSpeed, onSeek, following, onFollow }: Props) {
  const [query, setQuery] = useState('')
  const [panelOpen, setPanelOpen] = useState(true)
  const [detailOpen, setDetailOpen] = useState(true)
  const [showSettings, setShowSettings] = useState(false)
  const selected = snapshot.vehicles.find((vehicle) => vehicle.id === selectedId)
  const counts = useMemo(() => ({
    moving: snapshot.vehicles.filter((vehicle) => vehicle.status === 'moving').length,
    loading: snapshot.vehicles.filter((vehicle) => vehicle.status === 'loading').length,
    alerts: snapshot.vehicles.filter((vehicle) => vehicle.outsideGeofence).length,
    activeWorkers: snapshot.workers.filter((worker) => worker.shift === 'on shift').length,
  }), [snapshot])
  const filtered = snapshot.vehicles.filter((vehicle) => vehicle.id.toLowerCase().includes(query.toLowerCase()) && layers.statuses.includes(vehicle.status))
  const toggleStatus = (status: VehicleStatus) => onLayers({ ...layers, statuses: layers.statuses.includes(status) ? layers.statuses.filter((item) => item !== status) : [...layers.statuses, status] })
  const toggleShift = (shift: TrackingLayers['workerShifts'][number]) => onLayers({ ...layers, workerShifts: layers.workerShifts.includes(shift) ? layers.workerShifts.filter((item) => item !== shift) : [...layers.workerShifts, shift] })

  return <>
    <div className="pointer-events-auto absolute left-3 top-3 z-10 flex max-w-[calc(100%-24px)] flex-wrap gap-2 sm:left-5 sm:top-5">
      {[[`${snapshot.vehicles.length}`, 'TRUCKS', 'text-white'], [`${counts.moving}`, 'MOVING', 'text-emerald-300'], [`${counts.activeWorkers}`, 'ON SHIFT', 'text-white'], [`${counts.alerts}`, 'GEOFENCE', counts.alerts ? 'text-amber-300' : 'text-white']].map(([value, label, color]) => <div key={label} className="min-w-[84px] rounded-md border border-white/15 bg-[#101a15]/95 px-3 py-2 shadow-lg backdrop-blur"><div className={`text-lg font-semibold leading-5 ${color}`}>{value}</div><div className="mt-1 text-[9px] font-bold tracking-[.13em] text-[#8ea894]">{label}</div></div>)}
    </div>
    <div className="pointer-events-auto absolute bottom-12 left-3 z-10 w-[min(470px,calc(100%-24px))] rounded-lg border border-white/15 bg-[#111d17]/95 p-3 shadow-2xl backdrop-blur sm:bottom-14 sm:left-5">
      <div className="flex items-center gap-2"><button type="button" aria-label={paused ? 'Resume simulation' : 'Pause simulation'} onClick={() => onPaused(!paused)} className="grid size-8 place-items-center rounded bg-emerald-400 text-[#11251a]">{paused ? <Play size={16} /> : <Pause size={16} />}</button><div className="min-w-0 flex-1"><div className="flex justify-between text-[10px] font-semibold uppercase tracking-[.12em] text-[#9eba9f]"><span>Simulated route playback</span><span>{timeLabel(snapshot.timeSeconds)} / 20:00</span></div><input aria-label="Route playback time" type="range" min="0" max={SIMULATION_DURATION} value={Math.floor(snapshot.timeSeconds)} onChange={(event) => onSeek(Number(event.target.value))} className="mt-1 w-full accent-emerald-400" /></div><select aria-label="Simulation speed" value={speed} onChange={(event) => onSpeed(Number(event.target.value))} className="rounded border border-white/15 bg-[#1b2b20] px-2 py-1 text-xs text-white"><option value={1}>1×</option><option value={2}>2×</option><option value={4}>4×</option></select></div>
    </div>
    <div className={`pointer-events-auto absolute right-3 top-[108px] z-10 flex w-[min(330px,calc(100%-24px))] flex-col rounded-lg border border-white/15 bg-[#111c16]/96 shadow-2xl backdrop-blur sm:right-5 sm:top-5 ${panelOpen ? 'bottom-[118px] sm:bottom-5' : ''}`}>
      <div className="flex items-center justify-between border-b border-white/10 px-4 py-3"><div><p className="text-[9px] font-bold uppercase tracking-[.18em] text-emerald-300">Command center · simulation</p><h3 className="mt-1 text-sm font-semibold">Fleet operations</h3></div><button type="button" onClick={() => setPanelOpen(!panelOpen)} aria-label={panelOpen ? 'Collapse fleet panel' : 'Expand fleet panel'} className="rounded p-1 text-[#a9c2ae] hover:bg-white/10">{panelOpen ? <ChevronUp size={18} /> : <ChevronDown size={18} />}</button></div>
      {panelOpen && <><div className="border-b border-white/10 p-3"><label className="flex items-center gap-2 rounded border border-white/10 bg-[#1b2920] px-2 py-1.5 text-[#91a998]"><Search size={15} /><input aria-label="Search vehicles" value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search EG-001…" className="min-w-0 flex-1 bg-transparent text-xs text-white outline-none placeholder:text-[#708a76]" /></label><button type="button" onClick={() => setShowSettings(!showSettings)} className="mt-2 flex items-center gap-2 text-[11px] text-[#adc7b1]"><SlidersHorizontal size={14} /> Layers & filters {showSettings ? <ChevronUp size={13} /> : <ChevronDown size={13} />}</button>{showSettings && <div className="mt-2 space-y-2 border-t border-white/10 pt-2 text-[11px]"><div className="grid grid-cols-2 gap-1">{(['vehicles', 'workers', 'routes', 'geofences'] as const).map((key) => <label key={key} className="flex items-center gap-1.5 text-[#b9cabb]"><input type="checkbox" checked={layers[key]} onChange={() => onLayers({ ...layers, [key]: !layers[key] })} className="accent-emerald-400" />{key}</label>)}</div><div className="grid grid-cols-2 gap-1 border-t border-white/10 pt-2">{(['moving', 'stopped', 'loading', 'maintenance'] as const).map((status) => <label key={status} className="flex items-center gap-1.5 text-[#b9cabb]"><input type="checkbox" checked={layers.statuses.includes(status)} onChange={() => toggleStatus(status)} className="accent-emerald-400" />{status}</label>)}</div><div className="grid grid-cols-2 gap-1 border-t border-white/10 pt-2">{(['on shift', 'break', 'off shift'] as const).map((shift) => <label key={shift} className="flex items-center gap-1.5 text-[#b9cabb]"><input type="checkbox" checked={layers.workerShifts.includes(shift)} onChange={() => toggleShift(shift)} className="accent-emerald-400" />{shift}</label>)}</div></div>}</div>
      <div className="min-h-0 flex-1 overflow-y-auto"><div className="px-4 py-2 text-[9px] font-bold uppercase tracking-[.15em] text-[#799581]">Vehicles · {filtered.length} shown</div>{filtered.map((vehicle) => <button type="button" key={vehicle.id} onClick={() => onSelect(vehicle.id)} className={`flex w-full items-center justify-between border-b border-white/[.055] px-4 py-2 text-left hover:bg-white/5 ${selectedId === vehicle.id ? 'bg-emerald-400/10' : ''}`}><span><span className="text-xs font-semibold">{vehicle.id}</span><span className="ml-2 text-[10px] text-[#78937e]">{vehicle.zoneId}</span></span><span className={`text-[10px] capitalize ${statusColors[vehicle.status]}`}>{vehicle.status}</span></button>)}</div>
      {selected && detailOpen && <div className="border-t border-emerald-300/20 bg-[#172a1e] p-4"><div className="flex items-center justify-between"><div><p className="text-[9px] uppercase tracking-[.16em] text-emerald-300">Selected vehicle · simulated</p><h4 className="mt-1 text-sm font-semibold">{selected.id}</h4></div><div className="flex gap-1"><button type="button" onClick={() => onFollow(!following)} title={following ? 'Stop camera follow' : 'Follow vehicle'} aria-label={following ? 'Stop camera follow' : 'Follow vehicle'} className={`rounded p-1.5 ${following ? 'bg-emerald-400 text-[#11251a]' : 'bg-white/10 text-white'}`}><Crosshair size={15} /></button><button type="button" onClick={() => onSelect(null)} aria-label="Close vehicle detail" className="rounded bg-white/10 p-1.5"><X size={15} /></button></div></div><div className="mt-3 grid grid-cols-2 gap-y-2 text-[11px]"><span className="text-[#8ca992]">Speed</span><span className="text-right">{selected.speedKph} km/h</span><span className="text-[#8ca992]">Fuel / load</span><span className="text-right">{selected.fuelPercent}% / {selected.loadPercent}%</span><span className="text-[#8ca992]">GPS</span><span className="text-right font-mono text-[10px]">{selected.position[1].toFixed(5)}, {selected.position[0].toFixed(5)}</span><span className="text-[#8ca992]">ETA to route end</span><span className="text-right">{selected.etaSeconds === null ? 'Not moving' : `${Math.ceil(selected.etaSeconds / 60)} min`}</span><span className="text-[#8ca992]">Route progress</span><span className="text-right">{Math.round(selected.routeProgress * 100)}% · {selected.routeDirection}</span></div><p className="mt-2 text-[10px] text-[#87ad8c]">Completed route history in green · remaining in amber</p></div>}
      {selected && !detailOpen && <button type="button" onClick={() => setDetailOpen(true)} className="border-t border-white/10 px-4 py-2 text-left text-xs text-emerald-300">Show {selected.id} details <ChevronUp size={13} className="inline" /></button>}
      {selected && detailOpen && <button type="button" onClick={() => setDetailOpen(false)} className="border-t border-white/10 py-1 text-[10px] text-[#8da994]">Collapse detail <ChevronDown size={12} className="inline" /></button>}
      <div className="border-t border-white/10 p-3"><p className="text-[9px] font-bold uppercase tracking-[.15em] text-[#87a68e]">Activity feed · {counts.loading} loading</p><div className="mt-1 max-h-16 overflow-y-auto text-[10px] text-[#afc4b2]">{snapshot.events.length ? snapshot.events.map((event) => <p key={event.id} className="py-0.5">{event.kind === 'geofence' ? '⚠' : '•'} {event.message}</p>) : 'No simulated alerts at this playback point.'}</div></div></>}
    </div>
  </>
}
