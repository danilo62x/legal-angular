import { Injectable, effect, signal } from '@angular/core';
import {
  CASES,
  CLIENTS,
  DEADLINES,
  DOCUMENTS,
  FEES,
  HEARINGS,
  LAWYERS,
  MOVEMENTS,
} from '@app/data/mock';
import { EMPTY_CASE_FILTERS, type CaseFilters } from '@app/data/query';
import type {
  Case,
  CaseArea,
  CaseDocument,
  CasePhase,
  CaseStatus,
  Client,
  ClientKind,
  Deadline,
  Fee,
  Hearing,
  HearingType,
  Lawyer,
  Movement,
} from '@app/data/types';

/** Shape used by the new-case form. */
export interface CaseDraft {
  title: string;
  area: CaseArea;
  clientId: string;
  opposing: string;
  court: string;
  value: number;
  responsibleId: string;
  phase: CasePhase;
}

/** Shape used by the new-client form. */
export interface ClientDraft {
  name: string;
  kind: ClientKind;
  document: string;
  email: string;
  phone: string;
  city: string;
}

/** Shape used by the new-hearing form. */
export interface HearingDraft {
  caseId: string;
  datetime: string;
  type: HearingType;
  location: string;
  online: boolean;
}

const STORAGE_KEY = 'le-legal';

interface Persisted {
  cases: Case[];
  movements: Movement[];
  deadlines: Deadline[];
  hearings: Hearing[];
  clients: Client[];
  fees: Fee[];
  filters: CaseFilters;
}

function load(): Persisted {
  const fallback: Persisted = {
    cases: CASES,
    movements: MOVEMENTS,
    deadlines: DEADLINES,
    hearings: HEARINGS,
    clients: CLIENTS,
    fees: FEES,
    filters: EMPTY_CASE_FILTERS,
  };
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as { state?: Partial<Persisted> } & Partial<Persisted>;
      const s = parsed.state ?? parsed;
      return { ...fallback, ...s };
    }
  } catch {}
  return fallback;
}

let seq = 0;
const nextId = (prefix: string) => `${prefix}-new-${Date.now()}-${++seq}`;

/** Generate a plausible CNJ-style process number for new cases. */
function genCaseNumber(): string {
  const n = String(1000000 + Math.floor(Math.random() * 8999999));
  const dv = String(10 + Math.floor(Math.random() * 89));
  const year = new Date().getFullYear();
  return `${n}-${dv}.${year}.8.26.0100`;
}

@Injectable({ providedIn: 'root' })
export class LegalService {
  private initial = load();

  readonly cases = signal<Case[]>(this.initial.cases);
  readonly movements = signal<Movement[]>(this.initial.movements);
  readonly deadlines = signal<Deadline[]>(this.initial.deadlines);
  readonly hearings = signal<Hearing[]>(this.initial.hearings);
  readonly clients = signal<Client[]>(this.initial.clients);
  /** lawyers (equipe / sócios) are static — not persisted */
  readonly lawyers = signal<Lawyer[]>(LAWYERS);
  readonly fees = signal<Fee[]>(this.initial.fees);
  /** documents (mock metadata) are static — not persisted */
  readonly documents = signal<CaseDocument[]>(DOCUMENTS);
  /** persisted filter state for the cases table */
  readonly filters = signal<CaseFilters>(this.initial.filters);

  constructor() {
    effect(() => {
      try {
        localStorage.setItem(
          STORAGE_KEY,
          JSON.stringify({
            cases: this.cases(),
            movements: this.movements(),
            deadlines: this.deadlines(),
            hearings: this.hearings(),
            clients: this.clients(),
            fees: this.fees(),
            filters: this.filters(),
          })
        );
      } catch {}
    });
  }

  addCase(draft: CaseDraft): Case {
    const item: Case = {
      id: nextId('proc'),
      number: genCaseNumber(),
      title: draft.title,
      area: draft.area,
      status: 'ativo',
      phase: draft.phase,
      clientId: draft.clientId,
      opposing: draft.opposing,
      court: draft.court,
      value: Math.abs(draft.value) || 0,
      responsibleId: draft.responsibleId,
      openedDate: new Date().toISOString(),
    };
    const intro: Movement = {
      id: nextId('mov'),
      caseId: item.id,
      date: new Date().toISOString(),
      title: 'Distribuição da ação',
      description: 'Processo cadastrado e distribuído.',
      important: true,
    };
    this.cases.update((arr) => [item, ...arr]);
    this.movements.update((arr) => [intro, ...arr]);
    return item;
  }

  updateCase(id: string, patch: Partial<Case>) {
    this.cases.update((arr) => arr.map((c) => (c.id === id ? { ...c, ...patch } : c)));
  }

  setCaseStatus(id: string, status: CaseStatus) {
    this.cases.update((arr) => arr.map((c) => (c.id === id ? { ...c, status } : c)));
  }

  addMovement(caseId: string, title: string, description: string): Movement {
    const mov: Movement = {
      id: nextId('mov'),
      caseId,
      date: new Date().toISOString(),
      title,
      description,
    };
    this.movements.update((arr) => [mov, ...arr]);
    return mov;
  }

  markDeadlineDone(id: string) {
    this.deadlines.update((arr) =>
      arr.map((d) => (d.id === id ? { ...d, status: 'cumprido', doneDate: new Date().toISOString() } : d))
    );
  }

  addHearing(draft: HearingDraft): Hearing {
    const hearing: Hearing = {
      id: nextId('aud'),
      caseId: draft.caseId,
      datetime: new Date(draft.datetime).toISOString(),
      type: draft.type,
      location: draft.location,
      online: draft.online,
    };
    this.hearings.update((arr) => [hearing, ...arr]);
    return hearing;
  }

  addClient(draft: ClientDraft): Client {
    const client: Client = {
      id: nextId('cli'),
      name: draft.name,
      kind: draft.kind,
      document: draft.document,
      email: draft.email,
      phone: draft.phone,
      city: draft.city,
      since: new Date().toISOString(),
    };
    this.clients.update((arr) => [client, ...arr]);
    return client;
  }

  setFilters(patch: Partial<CaseFilters>) {
    this.filters.update((f) => ({ ...f, ...patch }));
  }

  resetFilters() {
    this.filters.set(EMPTY_CASE_FILTERS);
  }

  reset() {
    this.cases.set(CASES);
    this.movements.set(MOVEMENTS);
    this.deadlines.set(DEADLINES);
    this.hearings.set(HEARINGS);
    this.clients.set(CLIENTS);
    this.lawyers.set(LAWYERS);
    this.fees.set(FEES);
    this.documents.set(DOCUMENTS);
    this.filters.set(EMPTY_CASE_FILTERS);
  }
}
