import { Layers3 } from 'lucide-react'
import { Link } from 'react-router-dom'

export function Brand({ to = '/' }: { to?: string }) {
  return (
    <Link to={to} className="inline-flex items-center gap-3 text-white" aria-label="ECOGRID home">
      <span className="grid size-9 place-items-center rounded-lg bg-emerald-400 text-[#10231c]"><Layers3 size={21} strokeWidth={2.4} /></span>
      <span className="text-[18px] font-bold tracking-[.13em]">ECOGRID<span className="ml-1 text-emerald-400">.</span></span>
    </Link>
  )
}
