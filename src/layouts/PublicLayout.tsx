import { ArrowUpRight, Menu } from 'lucide-react'
import { Link, Outlet } from 'react-router-dom'
import { Brand } from '../components/Brand'

export function PublicLayout() {
  return (
    <div className="min-h-screen bg-[#101613] text-[#edf5ee]">
      <header className="relative z-10 mx-auto flex max-w-[1440px] items-center justify-between border-b border-white/10 px-6 py-5 lg:px-12">
        <Brand />
        <nav className="hidden items-center gap-9 text-sm text-[#aebbb3] md:flex" aria-label="Public navigation">
          <a href="#platform" className="hover:text-white">Platform</a><a href="#approach" className="hover:text-white">Approach</a><a href="#impact" className="hover:text-white">Impact</a>
        </nav>
        <Link to="/admin" className="hidden items-center gap-2 rounded-md border border-white/20 px-4 py-2.5 text-xs font-semibold uppercase tracking-widest hover:border-emerald-400 md:inline-flex">Explore platform <ArrowUpRight size={15} /></Link>
        <Link to="/admin" className="md:hidden" aria-label="Explore platform"><Menu /></Link>
      </header>
      <Outlet />
      <footer className="mx-auto flex max-w-[1440px] flex-col gap-3 border-t border-white/10 px-6 py-8 text-xs text-[#8c9d92] md:flex-row md:justify-between lg:px-12"><span>© 2026 ECOGRID · Concept platform</span><span>Demonstration only · No live operational data</span></footer>
    </div>
  )
}
