import type { OperationsState } from '../store/operations'

export interface InsightRow { cells: string[]; href?: string }
export interface InsightAnswer {
  title: string
  summary: string
  source: string
  table?: { columns: string[]; rows: InsightRow[] }
  chart?: { label: string; value: number }[]
  links?: { label: string; href: string }[]
  note?: string
  supported: boolean
}

// A future server-side adapter can implement this interface after identity, consent,
// validation and data-governance work. Browser code must never contain provider keys.
export interface AiOperationsProvider {
  answer(question: string, state: OperationsState): Promise<InsightAnswer>
}
