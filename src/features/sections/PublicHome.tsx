import { ArrowDownRight, ArrowRight, ArrowUpRight, Factory, Network, Recycle, Route } from 'lucide-react'
import { Link } from 'react-router-dom'
import { SimulationBadge } from '../../components/SimulationBadge'

export default function PublicHome() {
  return (
    <main>
      <section className="relative isolate mx-auto grid min-h-[690px] max-w-[1440px] overflow-hidden border-x border-white/5 lg:grid-cols-[1.05fr_.95fr]">
        <div className="relative z-10 flex flex-col justify-center px-6 py-20 lg:px-12 lg:py-28">
          <p className="mb-8 flex items-center gap-3 text-[11px] font-semibold uppercase tracking-[.22em] text-emerald-400"><span className="h-px w-9 bg-emerald-400" /> Infrastructure for a circular future</p>
          <h1 className="max-w-[720px] text-[clamp(3.3rem,6vw,6.7rem)] leading-[.99] font-semibold tracking-[-.065em]">Waste is a<br /><span className="text-emerald-400">resource</span><span className="text-[#8d9d91]"> in the</span><br />right system<span className="text-emerald-400">.</span></h1>
          <p className="mt-8 max-w-[540px] text-base leading-8 text-[#aab8ae]">A connected operating layer for collection, recovery and measurable impact. Built to help industry and public partners see the whole system clearly.</p>
          <div className="mt-11 flex flex-wrap items-center gap-5"><Link to="/admin" className="inline-flex items-center gap-4 rounded-md bg-emerald-400 px-6 py-4 text-sm font-bold text-[#10231c] hover:bg-emerald-300">Explore the platform <ArrowUpRight size={18} /></Link><a href="#platform" className="inline-flex items-center gap-2 text-sm font-medium text-white hover:text-emerald-400">Discover the system <ArrowRight size={16} /></a></div>
          <div className="mt-16"><SimulationBadge /></div>
        </div>
        <div className="relative min-h-[420px] overflow-hidden border-t border-white/10 bg-[#17241d] lg:border-t-0 lg:border-l">
          <div className="absolute inset-0 opacity-70 [background-image:linear-gradient(rgba(119,194,148,.10)_1px,transparent_1px),linear-gradient(90deg,rgba(119,194,148,.10)_1px,transparent_1px)] [background-size:48px_48px] [mask-image:radial-gradient(ellipse_at_center,black_35%,transparent_80%)]" />
          <div className="absolute top-[15%] left-[12%] size-[65%] rounded-full border border-emerald-300/10 shadow-[0_0_0_50px_rgba(82,191,123,.03),0_0_0_110px_rgba(82,191,123,.025),0_0_0_170px_rgba(82,191,123,.02)]" />
          <div className="absolute top-[16%] left-[10%] flex h-[65%] w-[75%] rotate-[-19deg] items-center justify-center rounded-[50%] border border-emerald-400/25 shadow-[inset_0_0_80px_rgba(76,196,122,.08)]"><div className="flex h-[70%] w-[72%] items-center justify-center rounded-[50%] border border-emerald-400/35"><div className="grid size-[56%] place-items-center rounded-full border border-emerald-400/50 bg-emerald-400/10 shadow-[0_0_80px_rgba(72,214,123,.14)]"><Recycle className="size-20 text-emerald-300/80" strokeWidth={.75} /></div></div></div>
          <div className="absolute top-[16%] right-[8%] rounded border border-emerald-300/25 bg-[#16231c]/85 px-4 py-3 text-xs shadow-xl"><span className="block text-[#a6b8a9]">RESOURCE FLOW</span><span className="mt-1 block text-lg font-semibold text-emerald-300">↗ Optimized</span></div>
          <div className="absolute bottom-[15%] left-[7%] rounded border border-white/15 bg-[#16231c]/90 px-4 py-3 text-xs shadow-xl"><span className="block text-[#a6b8a9]">NETWORK STATUS</span><span className="mt-1 block font-semibold text-white">Connected systems <span className="text-emerald-400">●</span></span></div>
          <div className="absolute right-6 bottom-6 text-[10px] tracking-[.2em] text-emerald-200/40">SYSTEM VISUALIZATION / CONCEPT 01</div>
        </div>
      </section>
      <section id="platform" className="border-y border-white/10 bg-[#141c17]"><div className="mx-auto grid max-w-[1440px] gap-8 px-6 py-10 md:grid-cols-3 lg:px-12"><div className="flex items-center gap-4"><Route className="text-emerald-400" /><span className="text-sm text-[#c1cfc3]">Connected collection</span></div><div className="flex items-center gap-4"><Factory className="text-emerald-400" /><span className="text-sm text-[#c1cfc3]">Intelligent recovery</span></div><div className="flex items-center gap-4"><Network className="text-emerald-400" /><span className="text-sm text-[#c1cfc3]">Transparent reporting</span></div></div></section>
      <section id="approach" className="mx-auto grid max-w-[1440px] gap-12 px-6 py-24 lg:grid-cols-2 lg:px-12"><div><p className="text-xs font-bold uppercase tracking-[.2em] text-emerald-400">01 / The operating layer</p><h2 className="mt-6 max-w-lg text-4xl font-semibold tracking-[-.045em] md:text-5xl">From fragmented operations to one coherent picture.</h2></div><div className="flex flex-col justify-between"><p className="max-w-xl text-lg leading-8 text-[#9faf9f]">ECOGRID brings field activity, facilities and material flows into a shared view. This first release demonstrates the architecture and visual language—not a live service.</p><Link to="/admin" className="mt-8 inline-flex items-center gap-3 self-start border-b border-emerald-400 pb-2 text-sm font-semibold text-emerald-400">View operational preview <ArrowDownRight size={18} /></Link></div></section>
      <section id="impact" className="border-t border-white/10 bg-[#19231c]"><div className="mx-auto flex max-w-[1440px] flex-col justify-between gap-6 px-6 py-12 md:flex-row md:items-center lg:px-12"><p className="max-w-2xl text-2xl font-medium tracking-tight">Better decisions begin with a system you can see.</p><span className="text-xs uppercase tracking-[.18em] text-[#95a998]">Industrial intelligence / Public accountability</span></div></section>
    </main>
  )
}
