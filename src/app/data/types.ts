// Domain model for the Law Firm / Legal case-management template (processos,
// prazos, audiências, clientes, honorários). Human-readable labels render via
// i18n keys (areas, statuses, deadline/hearing types); raw data (party names,
// case numbers, values) lives in the mock data and stores directly.

/** Practice area of a case (área de atuação). */
export type CaseArea = 'civel' | 'trabalhista' | 'criminal' | 'tributario' | 'familia'

/** Lifecycle status of a case (processo). */
export type CaseStatus = 'ativo' | 'suspenso' | 'arquivado' | 'encerrado'

/** Procedural phase (fase processual). */
export type CasePhase = 'conhecimento' | 'instrucao' | 'recursal' | 'execucao' | 'sentenca'

/** Type of party in a case. */
export type ClientKind = 'pf' | 'pj'

export interface Lawyer {
  id: string
  name: string
  /** OAB registration, e.g. "OAB/SP 123.456" */
  oab: string
  /** primary practice area / specialty */
  specialty: CaseArea
  email: string
  phone: string
  /** short bio for the public team page */
  bio: string
  /** whether the lawyer is a partner (sócio) */
  partner: boolean
  /** Curated Unsplash avatar URL (120×120) */
  avatar?: string
}

export interface Client {
  id: string
  name: string
  kind: ClientKind
  /** CPF (PF) or CNPJ (PJ), masked */
  document: string
  email: string
  phone: string
  /** city / UF */
  city: string
  /** ISO date the client was onboarded */
  since: string
}

/** A movement / docket entry on a case timeline (andamento / movimentação). */
export interface Movement {
  id: string
  caseId: string
  /** ISO date */
  date: string
  /** short title, e.g. "Juntada de petição" */
  title: string
  description: string
  /** highlights important steps (sentença, decisão) on the timeline */
  important?: boolean
}

export type DeadlineStatus = 'pendente' | 'cumprido' | 'perdido'

/** A procedural deadline (prazo). */
export interface Deadline {
  id: string
  caseId: string
  /** type label, e.g. "Contestação", "Recurso de apelação" */
  type: string
  /** ISO due date (vencimento) */
  dueDate: string
  status: DeadlineStatus
  /** lawyer responsible */
  responsibleId: string
  /** ISO date it was completed, when status = cumprido */
  doneDate?: string | null
}

export type HearingType = 'conciliacao' | 'instrucao' | 'julgamento' | 'una'

/** A scheduled hearing (audiência). */
export interface Hearing {
  id: string
  caseId: string
  /** ISO date-time */
  datetime: string
  type: HearingType
  /** courtroom / location */
  location: string
  /** virtual session flag */
  online: boolean
}

export type FeeStatus = 'pago' | 'pendente' | 'atrasado'
export type FeeKind = 'contratual' | 'sucumbencia' | 'exito' | 'consulta'

/** A legal fee / billing item (honorário). */
export interface Fee {
  id: string
  caseId: string
  clientId: string
  /** always positive, BRL */
  amount: number
  kind: FeeKind
  status: FeeStatus
  /** ISO due date */
  dueDate: string
  /** ISO paid date, when settled */
  paidDate?: string | null
}

/** A document attached to a case (mock metadata only). */
export interface CaseDocument {
  id: string
  caseId: string
  name: string
  /** ISO upload date */
  date: string
  /** size label, e.g. "1,2 MB" */
  size: string
}

/** A legal case / lawsuit (processo). */
export interface Case {
  id: string
  /** CNJ-like process number (mock), e.g. "1002345-12.2024.8.26.0100" */
  number: string
  /** short matter title */
  title: string
  area: CaseArea
  status: CaseStatus
  phase: CasePhase
  /** client (our client) */
  clientId: string
  /** opposing party name */
  opposing: string
  /** court / tribunal, e.g. "TJSP — 3ª Vara Cível" */
  court: string
  /** value of the claim (valor da causa), BRL */
  value: number
  /** responsible lawyer */
  responsibleId: string
  /** ISO date the case was opened (distribuição) */
  openedDate: string
}

// ---- Dashboard / reporting view-models -------------------------------------

export interface SeriesPoint {
  /** ISO date (period bucket) */
  date: string
  value: number
}

export interface AreaSlice {
  area: CaseArea
  count: number
}

export interface DashboardMetrics {
  activeCases: number
  upcomingDeadlines: number
  weekHearings: number
  receivableFees: number
  totalCases: number
  overdueDeadlines: number
}
