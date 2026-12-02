import { ArrowDown, ArrowUp, ChevronLeft, ChevronRight, Search, X } from 'lucide-react'
import { useState, type ReactNode } from 'react'

export const panelClass = 'rounded-lg border border-white/10 bg-[#19221b]'
export const inputClass = 'rounded border border-white/15 bg-[#111a14] px-3 py-2 text-xs text-white outline-none focus:border-emerald-400'
export const actionClass = 'inline-flex items-center justify-center gap-2 rounded border border-emerald-400/30 bg-emerald-400/10 px-3 py-2 text-xs font-semibold text-emerald-300 hover:bg-emerald-400/20'

export function ModuleBar({ eyebrow, title, note, action }: { eyebrow: string; title: string; note: string; action?: ReactNode }) {
  return <div className="flex flex-wrap items-end justify-between gap-3"><div><p className="text-[10px] font-bold uppercase tracking-[.19em] text-emerald-400">{eyebrow} / simulated</p><h2 className="mt-1 text-xl font-semibold tracking-tight">{title}</h2><p className="mt-1 text-xs text-[#8fa391]">{note}</p></div>{action}</div>
}

export function MetricRail({ items }: { items: { label: string; value: string; unit?: string }[] }) {
  return <div className={`${panelClass} grid divide-y divide-white/10 sm:grid-cols-2 sm:divide-y-0 xl:grid-cols-4`}>{items.map((item) => <div key={item.label} className="min-w-0 px-5 py-4 sm:border-r sm:border-white/10 last:border-0"><p className="text-[10px] font-semibold uppercase tracking-[.13em] text-[#8ba18e]">{item.label}</p><p className="mt-2 text-2xl font-semibold tabular-nums tracking-tight text-white">{item.value}<span className="ml-1.5 text-[11px] font-normal text-[#85a08a]">{item.unit}</span></p></div>)}</div>
}

export function SearchField({ value, onChange, placeholder }: { value: string; onChange: (value: string) => void; placeholder: string }) {
  return <label className="flex min-w-[210px] items-center gap-2 rounded border border-white/15 bg-[#111a14] px-3 text-[#8ea792]"><Search size={15} /><input aria-label={placeholder} value={value} onChange={(event) => onChange(event.target.value)} placeholder={placeholder} className="w-full bg-transparent py-2 text-xs text-white outline-none placeholder:text-[#69816e]" /></label>
}

export function StatusPill({ value }: { value: string }) {
  const tone = /moving|operational|completed|on shift|complete|receipt/i.test(value) ? 'border-emerald-400/25 bg-emerald-400/10 text-emerald-300' : /maintenance|missed|reduced|off shift/i.test(value) ? 'border-rose-300/20 bg-rose-300/10 text-rose-200' : 'border-amber-300/20 bg-amber-300/10 text-amber-200'
  return <span className={`inline-flex rounded border px-2 py-0.5 text-[10px] font-medium capitalize ${tone}`}>{value}</span>
}

export interface Column<Row> {
  key: string
  title: string
  render: (row: Row) => ReactNode
  sort?: (row: Row) => string | number
}

export function DataTable<Row>({ rows, columns, rowKey, onRow, pageSize = 10, empty = 'No records match the current filters.' }: { rows: Row[]; columns: Column<Row>[]; rowKey: (row: Row) => string; onRow?: (row: Row) => void; pageSize?: number; empty?: string }) {
  const [sortKey, setSortKey] = useState(columns[0]?.key ?? '')
  const [descending, setDescending] = useState(false)
  const [page, setPage] = useState(0)
  const sortColumn = columns.find((column) => column.key === sortKey)
  const sorted = sortColumn?.sort ? [...rows].sort((left, right) => {
    const leftValue = sortColumn.sort!(left)
    const rightValue = sortColumn.sort!(right)
    const result = typeof leftValue === 'number' && typeof rightValue === 'number' ? leftValue - rightValue : String(leftValue).localeCompare(String(rightValue))
    return descending ? -result : result
  }) : rows
  const lastPage = Math.max(0, Math.ceil(sorted.length / pageSize) - 1)
  const currentPage = Math.min(page, lastPage)
  const visible = sorted.slice(currentPage * pageSize, (currentPage + 1) * pageSize)
  return <div className={panelClass}><div className="overflow-x-auto"><table className="w-full min-w-[680px] text-left text-xs"><thead className="border-b border-white/10 bg-[#152019] text-[10px] uppercase tracking-[.13em] text-[#86a08b]"><tr>{columns.map((column) => <th key={column.key} scope="col" className="px-4 py-3 font-semibold">{column.sort ? <button type="button" onClick={() => { if (sortKey === column.key) setDescending(!descending); else { setSortKey(column.key); setDescending(false) }; setPage(0) }} className="inline-flex items-center gap-1 hover:text-white">{column.title}{sortKey === column.key ? descending ? <ArrowDown size={12} /> : <ArrowUp size={12} /> : null}</button> : column.title}</th>)}</tr></thead><tbody>{visible.map((row) => <tr key={rowKey(row)} tabIndex={onRow ? 0 : undefined} onClick={() => onRow?.(row)} onKeyDown={(event) => { if (onRow && (event.key === 'Enter' || event.key === ' ')) { event.preventDefault(); onRow(row) } }} className={`border-b border-white/[.055] last:border-0 ${onRow ? 'cursor-pointer hover:bg-emerald-400/[.055] focus:bg-emerald-400/[.055]' : ''}`}>{columns.map((column) => <td key={column.key} className="px-4 py-3.5 text-[#c2d0c4]">{column.render(row)}</td>)}</tr>)}</tbody></table>{visible.length === 0 && <p className="px-4 py-8 text-center text-xs text-[#90a493]">{empty}</p>}</div><div className="flex items-center justify-between gap-3 border-t border-white/10 px-4 py-3 text-[11px] text-[#8ba08e]"><span>{sorted.length ? `${currentPage * pageSize + 1}–${Math.min((currentPage + 1) * pageSize, sorted.length)}` : '0'} of {sorted.length} records</span><div className="flex items-center gap-2"><button type="button" aria-label="Previous page" disabled={currentPage === 0} onClick={() => setPage(currentPage - 1)} className="rounded border border-white/15 p-1 disabled:opacity-35"><ChevronLeft size={15} /></button><span>{currentPage + 1} / {lastPage + 1}</span><button type="button" aria-label="Next page" disabled={currentPage >= lastPage} onClick={() => setPage(currentPage + 1)} className="rounded border border-white/15 p-1 disabled:opacity-35"><ChevronRight size={15} /></button></div></div></div>
}

export function DetailDrawer({ title, subtitle, onClose, children }: { title: string; subtitle: string; onClose: () => void; children: ReactNode }) {
  return <div className="fixed inset-0 z-50"><button type="button" aria-label="Close details" onClick={onClose} className="absolute inset-0 bg-black/70" /><aside role="dialog" aria-modal="true" aria-label={title} className="absolute inset-y-0 right-0 w-full max-w-[470px] overflow-y-auto border-l border-white/15 bg-[#17221b] p-6 shadow-2xl"><div className="flex items-start justify-between gap-4 border-b border-white/10 pb-5"><div><p className="text-[10px] font-bold uppercase tracking-[.16em] text-emerald-400">{subtitle} · simulated</p><h2 className="mt-2 text-xl font-semibold">{title}</h2></div><button type="button" onClick={onClose} aria-label="Close details" className="rounded p-1 text-[#b2c4b5] hover:bg-white/10"><X size={20} /></button></div><div className="pt-5">{children}</div></aside></div>
}

export function DetailRow({ label, value }: { label: string; value: ReactNode }) {
  return <div className="flex items-start justify-between gap-4 border-b border-white/[.07] py-3 text-xs"><span className="text-[#8ea590]">{label}</span><span className="text-right font-medium text-[#e2ece3]">{value}</span></div>
}
