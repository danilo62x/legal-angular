import { ChangeDetectionStrategy, Component, EventEmitter, Input, Output, computed, inject, signal } from '@angular/core';
import { TranslocoModule, TranslocoService } from '@jsverse/transloco';
import { formatCurrency, formatDate, formatDateTime } from '@app/lib/format';
import type { Case } from '@app/data/types';
import { LegalService } from '@app/core/services/legal.service';
import { caseDeadlines, caseHearings, caseTimeline } from '@app/data/query';
import { CLIENT_BY_ID, LAWYER_BY_ID } from '@app/data/mock';
import { DrawerComponent } from '@app/components/ui/drawer.component';
import { TabsComponent, type TabItem } from '@app/components/ui/tabs.component';
import { BadgeComponent } from '@app/components/ui/badge.component';
import { IconComponent } from '@app/components/ui/icon-base.component';
import { EmptyStateComponent } from '@app/components/ui/empty-state.component';
import { AreaBadgeComponent } from './area-badge.component';
import { StatusPillComponent } from './status-pill.component';
import { CaseTimelineComponent } from './case-timeline.component';
import { DueDateBadgeComponent } from './due-date-badge.component';

@Component({
  selector: 'app-case-detail-drawer',
  standalone: true,
  imports: [
    TranslocoModule,
    DrawerComponent,
    TabsComponent,
    BadgeComponent,
    IconComponent,
    EmptyStateComponent,
    AreaBadgeComponent,
    StatusPillComponent,
    CaseTimelineComponent,
    DueDateBadgeComponent,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <ng-container *transloco="let t">
      <app-drawer [open]="!!caseItem" (closed)="onClose()" [title]="t('caseDetail.title')" width="max-w-xl">
        @if (caseItem; as c) {
          <div class="mb-5">
            <div class="flex flex-wrap items-center gap-2">
              <app-area-badge [area]="c.area" />
              <app-status-pill [status]="c.status" />
            </div>
            <h2 class="mt-3 text-lg font-bold text-heading">{{ c.title }}</h2>
            <p class="mt-0.5 font-mono text-xs text-muted">{{ c.number }}</p>

            <div class="mt-4 flex flex-wrap gap-2">
              @if (c.status !== 'ativo') {
                <button
                  type="button"
                  (click)="legal.setCaseStatus(c.id, 'ativo')"
                  class="focus-ring inline-flex h-9 items-center gap-1.5 rounded-lg border border-themed px-3 text-xs font-medium text-body hover:bg-gray-50 dark:hover:bg-gray-800"
                >
                  <app-icon name="check-circle" [size]="14" /> {{ t('caseDetail.reactivate') }}
                </button>
              }
              @if (c.status === 'ativo') {
                <button
                  type="button"
                  (click)="legal.setCaseStatus(c.id, 'suspenso')"
                  class="focus-ring inline-flex h-9 items-center gap-1.5 rounded-lg border border-themed px-3 text-xs font-medium text-body hover:bg-gray-50 dark:hover:bg-gray-800"
                >
                  <app-icon name="pause" [size]="14" /> {{ t('caseDetail.suspend') }}
                </button>
                <button
                  type="button"
                  (click)="legal.setCaseStatus(c.id, 'arquivado')"
                  class="focus-ring inline-flex h-9 items-center gap-1.5 rounded-lg border border-themed px-3 text-xs font-medium text-body hover:bg-gray-50 dark:hover:bg-gray-800"
                >
                  <app-icon name="folder" [size]="14" /> {{ t('caseDetail.archive') }}
                </button>
              }
            </div>
          </div>

          <app-tabs [tabs]="tabs()" [value]="tab()" (onChange)="tab.set($event)">
            @switch (tab()) {
              @case (0) {
                <div class="space-y-5">
                  <div class="grid grid-cols-2 gap-4">
                    <div>
                      <p class="text-xs text-muted">{{ t('caseDetail.client') }}</p>
                      <p class="mt-0.5 text-sm font-medium text-heading">{{ client()?.name ?? '—' }}</p>
                    </div>
                    <div>
                      <p class="text-xs text-muted">{{ t('caseDetail.opposing') }}</p>
                      <p class="mt-0.5 text-sm font-medium text-heading">{{ c.opposing }}</p>
                    </div>
                    <div>
                      <p class="text-xs text-muted">{{ t('caseDetail.document') }}</p>
                      <p class="mt-0.5 text-sm font-medium text-heading">{{ client()?.document ?? '—' }}</p>
                    </div>
                    <div>
                      <p class="text-xs text-muted">{{ t('caseDetail.responsible') }}</p>
                      <p class="mt-0.5 text-sm font-medium text-heading">{{ lawyer()?.name ?? '—' }}</p>
                    </div>
                    <div>
                      <p class="text-xs text-muted">{{ t('caseDetail.court') }}</p>
                      <p class="mt-0.5 text-sm font-medium text-heading">{{ c.court }}</p>
                    </div>
                    <div>
                      <p class="text-xs text-muted">{{ t('caseDetail.phase') }}</p>
                      <p class="mt-0.5 text-sm font-medium text-heading">{{ 'phase.' + c.phase | transloco }}</p>
                    </div>
                    <div>
                      <p class="text-xs text-muted">{{ t('caseDetail.value') }}</p>
                      <p class="mt-0.5 text-sm font-medium text-heading">{{ c.value > 0 ? cur(c.value) : '—' }}</p>
                    </div>
                    <div>
                      <p class="text-xs text-muted">{{ t('caseDetail.opened') }}</p>
                      <p class="mt-0.5 text-sm font-medium text-heading">{{ date(c.openedDate) }}</p>
                    </div>
                  </div>
                  @if (client(); as cl) {
                    <div class="rounded-xl border border-themed p-4">
                      <p class="text-xs font-medium text-muted">{{ t('caseDetail.contact') }}</p>
                      <p class="mt-1 flex items-center gap-2 text-sm text-body"><app-icon name="mail" [size]="14" /> {{ cl.email }}</p>
                      <p class="mt-1 flex items-center gap-2 text-sm text-body"><app-icon name="phone" [size]="14" /> {{ cl.phone }}</p>
                    </div>
                  }
                </div>
              }
              @case (1) {
                <app-case-timeline [movements]="timeline()" />
              }
              @case (2) {
                @if (deadlines().length === 0) {
                  <app-empty-state icon="clock" [title]="t('caseDetail.noDeadlines')" />
                } @else {
                  <div class="space-y-3">
                    @for (d of deadlines(); track d.id) {
                      <div class="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-themed p-3">
                        <div>
                          <p class="text-sm font-medium text-heading">{{ d.type }}</p>
                          <p class="text-xs text-muted">{{ lawyerName(d.responsibleId) }}</p>
                        </div>
                        <div class="flex items-center gap-2">
                          @if (d.status === 'pendente') {
                            <app-due-date-badge [date]="d.dueDate" [showDate]="false" />
                            <button
                              type="button"
                              (click)="legal.markDeadlineDone(d.id)"
                              class="focus-ring inline-flex h-8 items-center gap-1 rounded-lg bg-brand-500 px-2.5 text-xs font-medium text-white hover:bg-brand-600"
                            >
                              <app-icon name="check" [size]="13" [strokeWidth]="2.4" /> {{ t('deadlines.markDone') }}
                            </button>
                          } @else {
                            <app-badge [color]="d.status === 'cumprido' ? 'success' : 'error'">{{ 'deadlineStatus.' + d.status | transloco }}</app-badge>
                          }
                        </div>
                      </div>
                    }
                  </div>
                }
              }
              @case (3) {
                @if (hearings().length === 0) {
                  <app-empty-state icon="calendar" [title]="t('caseDetail.noHearings')" />
                } @else {
                  <div class="space-y-3">
                    @for (h of hearings(); track h.id) {
                      <div class="flex items-center justify-between gap-3 rounded-xl border border-themed p-3">
                        <div>
                          <p class="text-sm font-medium text-heading">{{ 'hearingType.' + h.type | transloco }}</p>
                          <p class="text-xs text-muted">{{ h.location }}</p>
                        </div>
                        <p class="text-xs font-medium text-body">{{ dateTime(h.datetime) }}</p>
                      </div>
                    }
                  </div>
                }
              }
              @case (4) {
                @if (documents().length === 0) {
                  <app-empty-state icon="folder" [title]="t('caseDetail.noDocuments')" />
                } @else {
                  <div class="space-y-2">
                    @for (d of documents(); track d.id) {
                      <div class="flex items-center gap-3 rounded-xl border border-themed p-3">
                        <span class="flex h-9 w-9 items-center justify-center rounded-lg bg-gray-100 text-gray-500 dark:bg-gray-800">
                          <app-icon name="file-text" [size]="16" />
                        </span>
                        <div class="min-w-0 flex-1">
                          <p class="truncate text-sm font-medium text-heading">{{ d.name }}</p>
                          <p class="text-xs text-muted">{{ date(d.date) }} · {{ d.size }}</p>
                        </div>
                        <button type="button" class="text-muted transition hover:text-brand-500" aria-label="download">
                          <app-icon name="download" [size]="16" />
                        </button>
                      </div>
                    }
                  </div>
                }
              }
            }
          </app-tabs>
        }
      </app-drawer>
    </ng-container>
  `,
})
export class CaseDetailDrawerComponent {
  protected legal = inject(LegalService);
  private transloco = inject(TranslocoService);

  private _case = signal<Case | null>(null);
  @Input() set caseItem(value: Case | null) {
    this._case.set(value);
    this.tab.set(0);
  }
  get caseItem() {
    return this._case();
  }
  @Output() closed = new EventEmitter<void>();

  readonly tab = signal(0);

  private id = computed(() => this._case()?.id ?? '');
  readonly timeline = computed(() => caseTimeline(this.legal.movements(), this.id()));
  readonly deadlines = computed(() => caseDeadlines(this.legal.deadlines(), this.id()));
  readonly hearings = computed(() => caseHearings(this.legal.hearings(), this.id()));
  readonly documents = computed(() => this.legal.documents().filter((d) => d.caseId === this.id()));
  readonly client = computed(() => {
    const c = this._case();
    return c ? CLIENT_BY_ID[c.clientId] : undefined;
  });
  readonly lawyer = computed(() => {
    const c = this._case();
    return c ? LAWYER_BY_ID[c.responsibleId] : undefined;
  });

  readonly tabs = computed<TabItem[]>(() => {
    const t = (k: string) => this.transloco.translate(k);
    return [
      { label: t('caseDetail.tabs.parties'), icon: 'users' },
      { label: t('caseDetail.tabs.movements'), icon: 'activity' },
      { label: t('caseDetail.tabs.deadlines'), icon: 'clock' },
      { label: t('caseDetail.tabs.hearings'), icon: 'calendar' },
      { label: t('caseDetail.tabs.documents'), icon: 'file-text' },
    ];
  });

  private lang() {
    return this.transloco.getActiveLang();
  }
  cur(v: number) {
    return formatCurrency(v, this.lang());
  }
  date(iso: string) {
    return formatDate(iso, this.lang());
  }
  dateTime(iso: string) {
    return formatDateTime(iso, this.lang());
  }
  lawyerName(id: string) {
    return LAWYER_BY_ID[id]?.name ?? '—';
  }

  onClose() {
    this.closed.emit();
  }
}
