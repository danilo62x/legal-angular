import { CASE_BY_ID, CLIENT_BY_ID } from './mock'
import type {
  AreaSlice,
  Case,
  CaseArea,
  CaseStatus,
  DashboardMetrics,
  Deadline,
  Fee,
  Hearing,
  Movement,
  SeriesPoint,
} from './types'

// ---- Case filtering / search / pagination -----------------------------------

export interface CaseFilters {
  query: string
  area: CaseArea | ''
  status: CaseStatus | ''
  responsibleId: string
}

export const EMPTY_CASE_FILTERS: CaseFilters = {
  query: '',
  area: '',
  status: '',
  responsibleId: '',
}

export function filterCases(list: Case[], f: CaseFilters): Case[] {
  const q = f.query.trim().toLowerCase()
  return list.filter((c) => {
    if (q) {
      const client = CLIENT_BY_ID[c.clientId]?.name.toLowerCase() ?? ''
      const haystack = `${c.number} ${c.title.toLowerCase()} ${client} ${c.opposing.toLowerCase()} ${c.court.toLowerCase()}`
      if (!haystack.includes(q)) return false
    }
    if (f.area && c.area !== f.area) return false
    if (f.status && c.status !== f.status) return false
    if (f.responsibleId && c.responsibleId !== f.responsibleId) return false
    return true
  })
}

export function paginate<T>(list: T[], page: number, pageSize: number): T[] {
  const start = (page - 1) * pageSize
  return list.slice(start, start + pageSize)
}

// ---- Case grouping ----------------------------------------------------------

const AREAS: CaseArea[] = ['civel', 'trabalhista', 'criminal', 'tributario', 'familia']

/** Count of cases per practice area (donut). Only counts active-ish cases. */
export function casesByArea(cases: Case[]): AreaSlice[] {
  const map = new Map<CaseArea, number>()
  for (const c of cases) {
    if (c.status === 'arquivado' || c.status === 'encerrado') continue
    map.set(c.area, (map.get(c.area) ?? 0) + 1)
  }
  return AREAS.map((area) => ({ area, count: map.get(area) ?? 0 })).filter((s) => s.count > 0)
}

export function activeCases(cases: Case[]): Case[] {
  return cases.filter((c) => c.status === 'ativo')
}

// ---- Movements / timeline ---------------------------------------------------

/** All movements for a case, newest first. */
export function caseTimeline(movements: Movement[], caseId: string): Movement[] {
  return movements
    .filter((m) => m.caseId === caseId)
    .sort((a, b) => +new Date(b.date) - +new Date(a.date))
}

/**
 * Number of movements per month over the last `months` (inclusive), for the
 * dashboard "movimentações por período" area chart.
 */
export function movementsSeries(movements: Movement[], months = 6): SeriesPoint[] {
  const now = new Date()
  const buckets: { key: string; value: number }[] = []
  const index = new Map<string, number>()
  for (let offset = -(months - 1); offset <= 0; offset++) {
    const d = new Date(now.getFullYear(), now.getMonth() + offset, 1)
    const key = new Date(Date.UTC(d.getFullYear(), d.getMonth(), 1)).toISOString()
    index.set(key, buckets.length)
    buckets.push({ key, value: 0 })
  }
  for (const m of movements) {
    const d = new Date(m.date)
    const key = new Date(Date.UTC(d.getFullYear(), d.getMonth(), 1)).toISOString()
    const idx = index.get(key)
    if (idx === undefined) continue
    buckets[idx].value += 1
  }
  return buckets.map((b) => ({ date: b.key, value: b.value }))
}

// ---- Deadlines (prazos) -----------------------------------------------------

export function caseDeadlines(deadlines: Deadline[], caseId: string): Deadline[] {
  return deadlines
    .filter((d) => d.caseId === caseId)
    .sort((a, b) => +new Date(a.dueDate) - +new Date(b.dueDate))
}

/** Pending deadlines sorted by due date, soonest first. */
export function pendingDeadlines(deadlines: Deadline[]): Deadline[] {
  return deadlines
    .filter((d) => d.status === 'pendente')
    .sort((a, b) => +new Date(a.dueDate) - +new Date(b.dueDate))
}

/** Pending deadlines due within `days`, soonest first (dashboard widget). */
export function upcomingDeadlines(deadlines: Deadline[], days = 14): Deadline[] {
  const limit = Date.now() + days * 86400000
  return pendingDeadlines(deadlines).filter((d) => new Date(d.dueDate).getTime() <= limit)
}

/** Count of pending deadlines already past due (overdue but not yet lost). */
export function overdueDeadlineCount(deadlines: Deadline[]): number {
  const now = Date.now()
  return deadlines.filter((d) => d.status === 'pendente' && new Date(d.dueDate).getTime() < now).length
}

// ---- Hearings (audiências) --------------------------------------------------

function startOfWeek(d: Date): Date {
  const r = new Date(d)
  const day = r.getDay() // 0 = Sunday
  const diff = day === 0 ? -6 : 1 - day // week starts Monday
  r.setDate(r.getDate() + diff)
  r.setHours(0, 0, 0, 0)
  return r
}

/** Hearings within the current Mon–Sun week, earliest first. */
export function weekHearings(hearings: Hearing[]): Hearing[] {
  const start = startOfWeek(new Date())
  const end = new Date(start)
  end.setDate(end.getDate() + 7)
  return hearings
    .filter((h) => {
      const t = new Date(h.datetime).getTime()
      return t >= start.getTime() && t < end.getTime()
    })
    .sort((a, b) => +new Date(a.datetime) - +new Date(b.datetime))
}

/** Hearings in the current calendar month, earliest first. */
export function monthHearings(hearings: Hearing[]): Hearing[] {
  const now = new Date()
  return hearings
    .filter((h) => {
      const d = new Date(h.datetime)
      return d.getFullYear() === now.getFullYear() && d.getMonth() === now.getMonth() && d >= new Date(now.getFullYear(), now.getMonth(), now.getDate(), 0, 0, 0)
    })
    .sort((a, b) => +new Date(a.datetime) - +new Date(b.datetime))
}

/** Upcoming hearings (from now on), earliest first. */
export function upcomingHearings(hearings: Hearing[]): Hearing[] {
  const now = Date.now()
  return hearings
    .filter((h) => new Date(h.datetime).getTime() >= now)
    .sort((a, b) => +new Date(a.datetime) - +new Date(b.datetime))
}

export function caseHearings(hearings: Hearing[], caseId: string): Hearing[] {
  return hearings
    .filter((h) => h.caseId === caseId)
    .sort((a, b) => +new Date(b.datetime) - +new Date(a.datetime))
}

// ---- Fees / billing ---------------------------------------------------------

export function caseFees(fees: Fee[], caseId: string): Fee[] {
  return fees.filter((f) => f.caseId === caseId)
}

export function clientFees(fees: Fee[], clientId: string): Fee[] {
  return fees.filter((f) => f.clientId === clientId)
}

/** Sum of fees still receivable (pendente + atrasado). */
export function receivableFees(fees: Fee[]): number {
  return fees.filter((f) => f.status !== 'pago').reduce((s, f) => s + f.amount, 0)
}

export function paidFees(fees: Fee[]): number {
  return fees.filter((f) => f.status === 'pago').reduce((s, f) => s + f.amount, 0)
}

export function overdueFees(fees: Fee[]): number {
  return fees.filter((f) => f.status === 'atrasado').reduce((s, f) => s + f.amount, 0)
}

// ---- Dashboard metrics ------------------------------------------------------

export function metrics(
  cases: Case[],
  deadlines: Deadline[],
  hearings: Hearing[],
  fees: Fee[]
): DashboardMetrics {
  return {
    activeCases: cases.filter((c) => c.status === 'ativo').length,
    upcomingDeadlines: upcomingDeadlines(deadlines).length,
    weekHearings: weekHearings(hearings).length,
    receivableFees: receivableFees(fees),
    totalCases: cases.length,
    overdueDeadlines: overdueDeadlineCount(deadlines),
  }
}

// ---- Helpers to resolve relations -------------------------------------------

export function clientOfCase(caseId: string) {
  const c = CASE_BY_ID[caseId]
  return c ? CLIENT_BY_ID[c.clientId] : undefined
}
