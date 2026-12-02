import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowRight, Bot, Database, RotateCcw, Send, ShieldCheck, Sparkles } from 'lucide-react'
import { create } from 'zustand'
import { localOperationsProvider } from '../../lib/ai/rules'
import type { InsightAnswer } from '../../lib/ai/provider'
import { useOperationsStore } from '../../lib/store/operations'
import { actionClass, panelClass } from '../operations/Primitives'

interface Exchange { id: number; question: string; answer: InsightAnswer }
const useHistory = create<{ exchanges: Exchange[]; add: (entry: Exchange) => void; clear: () => void }>((set) => ({
  exchanges: [], add: (entry) => set((state) => ({ exchanges: [...state.exchanges, entry] })), clear: () => set({ exchanges: [] }),
}))
let nextId = 1

const suggestions = [
  'How much waste was collected today?',
  'Which vehicles require maintenance?',
  'Show inactive vehicles.',
  'Which facilities are operating near capacity?',
  'Compare recycling performance over the last seven days.',
  "Generate today's operational summary.",
]

function AnswerCard({ answer }: { answer: InsightAnswer }) {
  const max = Math.max(1, ...(answer.chart ?? []).map((item) => item.value))
  return <div className="mt-3 overflow-hidden rounded-xl border border-emerald-300/15 bg-[#19251d]">
    <div className="border-b border-white/10 px-5 py-4"><div className="flex items-center gap-2 text-[10px] font-bold uppercase tracking-[.16em] text-emerald-300"><Database size={13} /> Rule-based analysis · simulated</div><h3 className="mt-2 text-lg font-semibold text-white">{answer.title}</h3><p className="mt-2 text-sm leading-6 text-[#d0ded1]">{answer.summary}</p></div>
    {answer.table && <div className="overflow-x-auto px-5 py-4"><table className="w-full min-w-[400px] text-left text-xs"><thead><tr>{answer.table.columns.map((column) => <th key={column} className="border-b border-white/10 pb-2 pr-4 font-semibold text-[#91ab97]">{column}</th>)}</tr></thead><tbody>{answer.table.rows.map((row, index) => <tr key={`${row.cells[0]}-${index}`} className="border-b border-white/[.06] last:border-0">{row.cells.map((cell, cellIndex) => <td key={cellIndex} className="py-2.5 pr-4 text-[#d7e4d8]">{cellIndex === 0 && row.href ? <Link className="text-emerald-300 underline-offset-2 hover:underline" to={row.href}>{cell}</Link> : cell}</td>)}</tr>)}</tbody></table>{answer.table.rows.length === 0 && <p className="py-3 text-xs text-[#a7bba9]">No records match this rule in the current demo snapshot.</p>}</div>}
    {answer.chart && <div className="border-t border-white/10 px-5 py-4"><p className="mb-3 text-[10px] uppercase tracking-[.14em] text-[#97ad9a]">Recovered output · tonnes by day</p><div className="flex h-28 items-end gap-2" role="img" aria-label="Seven-day recovered output chart">{answer.chart.map((item) => <div key={item.label} className="flex min-w-0 flex-1 flex-col items-center gap-1"><span className="text-[10px] text-[#a9bdac]">{item.value.toFixed(1)}</span><div className="w-full rounded-t bg-emerald-400/70" style={{ height: `${Math.max(3, item.value / max * 70)}px` }} /><span className="text-[9px] text-[#829b87]">{item.label}</span></div>)}</div></div>}
    <div className="border-t border-white/10 px-5 py-3 text-[11px] leading-5 text-[#91a994]"><p><strong className="text-[#bed4c1]">Source:</strong> {answer.source}</p>{answer.note && <p className="mt-1"><strong className="text-[#bed4c1]">Method:</strong> {answer.note}</p>}{answer.links && <div className="mt-3 flex flex-wrap gap-2">{answer.links.map((link) => <Link key={link.href} to={link.href} className="inline-flex items-center gap-1 rounded border border-emerald-300/25 px-2 py-1 text-emerald-300 hover:bg-emerald-400/10">{link.label}<ArrowRight size={12} /></Link>)}</div>}</div>
  </div>
}

export default function AiAssistant() {
  const state = useOperationsStore()
  const exchanges = useHistory((history) => history.exchanges)
  const add = useHistory((history) => history.add)
  const clear = useHistory((history) => history.clear)
  const [draft, setDraft] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const bottom = useRef<HTMLDivElement>(null)
  useEffect(() => { bottom.current?.scrollIntoView?.({ behavior: 'smooth', block: 'end' }) }, [exchanges.length])
  const ask = async (question: string) => {
    const trimmed = question.trim()
    if (!trimmed || busy) return
    setDraft(''); setError(''); setBusy(true)
    try { add({ id: nextId++, question: trimmed, answer: await localOperationsProvider.answer(trimmed, useOperationsStore.getState()) }) }
    catch { setError('The local analysis could not complete. Please try again.') }
    finally { setBusy(false) }
  }
  return <div className="grid min-h-[680px] gap-5 xl:grid-cols-[280px_minmax(0,1fr)]">
    <aside className={`${panelClass} h-fit p-5`}><div className="flex size-10 items-center justify-center rounded-lg border border-emerald-300/25 bg-emerald-400/10 text-emerald-300"><Sparkles size={20} /></div><h2 className="mt-4 text-lg font-semibold">Operations copilot</h2><p className="mt-2 text-xs leading-5 text-[#9cb4a0]">Deterministic demo analysis of the current session’s operational records. No language model or external AI service is connected.</p><div className="mt-5 border-t border-white/10 pt-5"><p className="text-[10px] font-bold uppercase tracking-[.16em] text-emerald-400">Suggested questions</p><div className="mt-3 space-y-2">{suggestions.map((question) => <button key={question} type="button" onClick={() => void ask(question)} disabled={busy} className="group flex w-full items-start justify-between gap-2 rounded border border-white/10 bg-white/[.025] px-3 py-2.5 text-left text-xs leading-5 text-[#c6d5c8] hover:border-emerald-300/35 hover:bg-emerald-400/[.06] disabled:opacity-50"><span>{question}</span><ArrowRight size={13} className="mt-1 shrink-0 text-emerald-400" /></button>)}</div></div><div className="mt-5 flex items-start gap-2 border-t border-white/10 pt-4 text-[11px] leading-5 text-[#839e89]"><ShieldCheck size={16} className="mt-0.5 shrink-0" /> Calculations stay in this browser. Simulated values are not live operational data.</div></aside>
    <section className={`${panelClass} flex min-w-0 flex-col overflow-hidden`} aria-label="Operations copilot conversation"><div className="flex items-center justify-between gap-3 border-b border-white/10 px-5 py-4"><div className="flex items-center gap-3"><span className="grid size-9 place-items-center rounded-lg bg-emerald-400/10 text-emerald-300"><Bot size={19} /></span><div><h2 className="text-sm font-semibold">Analysis workspace</h2><p className="text-[11px] text-[#83a089]">Rule-based demo · {state.tracking ? 'last map playback snapshot' : 'demo baseline'}</p></div></div><button type="button" onClick={clear} disabled={!exchanges.length} className="inline-flex items-center gap-1.5 text-xs text-[#a6bbab] hover:text-white disabled:opacity-40"><RotateCcw size={13} /> Clear history</button></div>
      <div className="min-h-[440px] flex-1 space-y-6 overflow-y-auto px-4 py-6 md:px-7">{exchanges.length === 0 && <div className="mx-auto flex max-w-lg flex-col items-center py-20 text-center"><span className="grid size-14 place-items-center rounded-2xl border border-emerald-300/20 bg-emerald-400/10 text-emerald-300"><Bot size={27} /></span><h3 className="mt-5 text-xl font-semibold">Ask the operational record</h3><p className="mt-3 text-sm leading-6 text-[#92aa98]">Explore fleet, workforce, collection, facilities, recycling and inventory. Every answer shows its source and method where useful.</p></div>}{exchanges.map((exchange) => <article key={exchange.id} className="mx-auto max-w-3xl"><div className="ml-auto max-w-[85%] rounded-xl border border-white/10 bg-white/[.055] px-4 py-3 text-sm text-[#e7efe8]">{exchange.question}</div><AnswerCard answer={exchange.answer} /></article>)}{busy && <div role="status" className="mx-auto max-w-3xl animate-pulse text-xs text-emerald-300">Calculating from simulated records…</div>}{error && <p role="alert" className="text-sm text-rose-200">{error}</p>}<div ref={bottom} /></div>
      <form onSubmit={(event) => { event.preventDefault(); void ask(draft) }} className="border-t border-white/10 bg-[#151f18] p-4 md:p-5"><div className="flex gap-2 rounded-lg border border-white/15 bg-[#101a14] p-2 focus-within:border-emerald-400"><input aria-label="Ask about operations" value={draft} onChange={(event) => setDraft(event.target.value)} placeholder="Ask about the current simulated operations…" className="min-w-0 flex-1 bg-transparent px-2 text-sm text-white outline-none placeholder:text-[#78917e]" /><button type="submit" disabled={!draft.trim() || busy} className={`${actionClass} disabled:opacity-40`}><Send size={15} /> Analyze</button></div><p className="mt-2 text-[10px] text-[#78917d]">Local rules only · unsupported questions receive an honest limitation response.</p></form>
    </section>
  </div>
}
