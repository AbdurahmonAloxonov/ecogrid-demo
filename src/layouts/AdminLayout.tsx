import { ArrowUpRight, Bell, ChevronDown, Menu, Search, X } from 'lucide-react'
import { Link, NavLink, Outlet, useLocation } from 'react-router-dom'
import { Brand } from '../components/Brand'
import { SimulationBadge } from '../components/SimulationBadge'
import { adminSections, groupOrder } from '../app/navigation'
import { useUiStore } from '../lib/store/ui'

export function AdminLayout() {
  const location = useLocation()
  const sidebarOpen = useUiStore((state) => state.sidebarOpen)
  const setSidebarOpen = useUiStore((state) => state.setSidebarOpen)
  const section = adminSections.find((item) => item.path === location.pathname)

  return (
    <div className="min-h-screen bg-[#101512] text-[#e8f0e9]">
      {sidebarOpen && <button className="fixed inset-0 z-30 bg-black/70 lg:hidden" aria-label="Close navigation" onClick={() => setSidebarOpen(false)} />}
      <aside className={`fixed inset-y-0 left-0 z-40 flex w-[258px] flex-col border-r border-white/8 bg-[#151d18] transition-transform lg:translate-x-0 ${sidebarOpen ? 'translate-x-0' : '-translate-x-full'}`}>
        <div className="flex h-[76px] items-center justify-between border-b border-white/8 px-6"><Brand to="/admin" /><button onClick={() => setSidebarOpen(false)} className="lg:hidden" aria-label="Close navigation"><X size={19} /></button></div>
        <div className="px-4 pt-5"><div className="rounded-lg border border-white/10 bg-white/[.035] px-3 py-3"><div className="flex items-center justify-between text-[10px] font-bold uppercase tracking-[.15em] text-[#879a8d]"><span>Workspace</span><ChevronDown size={14} /></div><div className="mt-2 flex items-center gap-2 text-sm font-medium"><span className="grid size-7 place-items-center rounded bg-emerald-400/15 text-emerald-400">E</span> ECOGRID / Demo</div></div></div>
        <nav className="mt-5 flex-1 overflow-y-auto px-3 pb-5" aria-label="Admin navigation">
          {groupOrder.map((group) => <div key={group} className="mb-4"><p className="px-3 py-2 text-[10px] font-bold uppercase tracking-[.18em] text-[#64776a]">{group}</p><div className="space-y-0.5">{adminSections.filter((item) => item.group === group).map(({ path, label, icon: Icon }) => <NavLink key={path} to={path} end={path === '/admin'} onClick={() => setSidebarOpen(false)} className={({ isActive }) => `flex items-center gap-3 rounded-md px-3 py-2.5 text-[13px] transition-colors ${isActive ? 'bg-emerald-400/12 font-semibold text-emerald-300 shadow-[inset_2px_0_0_#4ade80]' : 'text-[#9eaea1] hover:bg-white/5 hover:text-white'}`}><Icon size={17} strokeWidth={1.8} />{label}</NavLink>)}</div></div>)}
        </nav>
        <div className="border-t border-white/8 px-5 py-4"><p className="text-[10px] font-semibold uppercase tracking-[.16em] text-[#6f8574]">Environment</p><div className="mt-2 flex items-center gap-2 text-xs text-[#bdcbbf]"><span className="size-2 rounded-full bg-amber-300" /> Demonstration workspace</div></div>
      </aside>
      <div className="lg:pl-[258px]">
        <header className="sticky top-0 z-20 flex h-[76px] items-center justify-between border-b border-white/8 bg-[#101512]/95 px-5 backdrop-blur-lg md:px-8 xl:px-10"><div className="flex items-center gap-4"><button className="lg:hidden" onClick={() => setSidebarOpen(true)} aria-label="Open navigation"><Menu size={21} /></button><span className="text-xs text-[#798b7e]">Workspace</span><span className="text-[#506054]">/</span><span className="text-sm font-medium">{section?.label ?? 'Not found'}</span></div><div className="flex items-center gap-4"><span className="hidden md:inline-flex"><SimulationBadge compact /></span><span className="hidden h-5 w-px bg-white/10 sm:block" /><Search size={18} className="hidden text-[#86998a] sm:block" aria-hidden="true" /><Bell size={18} className="text-[#86998a]" aria-hidden="true" /><span className="grid size-8 place-items-center rounded-full border border-emerald-300/25 bg-emerald-400/10 text-xs font-semibold text-emerald-300" title="Demo workspace">EG</span></div></header>
        <main className="mx-auto min-h-[calc(100vh-76px)] max-w-[1600px] px-5 py-8 md:px-8 xl:px-10"><div className="mb-7 flex flex-wrap items-center justify-between gap-4"><div><p className="mb-2 text-[10px] font-bold uppercase tracking-[.2em] text-emerald-400">Operations intelligence / Concept workspace</p><h1 className="text-3xl font-semibold tracking-[-.04em] md:text-[38px]">{section?.label ?? 'Page not found'}</h1><p className="mt-2 text-sm text-[#899b8c]">{section?.description}</p></div><Link to="/" className="inline-flex items-center gap-2 text-xs text-[#9aaca0] hover:text-emerald-400">Public site <ArrowUpRight size={15} /></Link></div><div className="mb-7 md:hidden"><SimulationBadge /></div><Outlet /></main>
      </div>
    </div>
  )
}
