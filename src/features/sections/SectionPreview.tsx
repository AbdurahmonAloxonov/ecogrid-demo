import { ArrowUpRight, Construction } from 'lucide-react'
import { Link } from 'react-router-dom'
import { adminSections } from '../../app/navigation'
import { SimulationBadge } from '../../components/SimulationBadge'

export function SectionPreview({ path }: { path: string }) {
  const section = adminSections.find((item) => item.path === path)
  if (!section) return null
  const Icon = section.icon
  return <div className="grid min-h-[500px] place-items-center rounded-lg border border-white/9 bg-[#19221b] px-5 py-14 text-center"><div className="max-w-lg"><div className="mx-auto grid size-16 place-items-center rounded-2xl border border-emerald-400/20 bg-emerald-400/8 text-emerald-300"><Icon size={29} strokeWidth={1.5} /></div><div className="mt-7"><SimulationBadge /></div><p className="mt-7 text-[10px] font-bold uppercase tracking-[.2em] text-[#7e977f]">Foundation / Module preview</p><h2 className="mt-3 text-3xl font-semibold tracking-tight">{section.label}</h2><p className="mt-4 text-sm leading-7 text-[#9eb1a1]">{section.description} This module is a planned integration surface; no live data, actions or backend are connected in this phase.</p><div className="mt-8 flex items-center justify-center gap-2 text-xs text-[#a2b7a4]"><Construction size={15} /> Workflow implementation planned for a later phase</div><Link to="/admin" className="mt-8 inline-flex items-center gap-2 text-sm font-semibold text-emerald-400 hover:text-emerald-300">Return to overview <ArrowUpRight size={16} /></Link></div></div>
}
