export function SimulationBadge({ compact = false }: { compact?: boolean }) {
  return <span className="inline-flex items-center gap-2 rounded-full border border-amber-400/25 bg-amber-400/8 px-3 py-1.5 text-[10px] font-bold uppercase tracking-[.14em] text-amber-200"><span className="size-1.5 rounded-full bg-amber-300" />{compact ? 'Simulated' : 'Simulation data · not live'}</span>
}
