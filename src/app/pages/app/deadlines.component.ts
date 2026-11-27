import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { TranslocoModule, TranslocoService } from '@jsverse/transloco';
import { usePageTitle } from '@app/core/page-title';
import { LegalService } from '@app/core/services/legal.service';
import { CASE_BY_ID } from '@app/data/mock';
import type { Case, DeadlineStatus } from '@app/data/types';
import type { Crumb } from '@app/components/ui/breadcrumb.component';
import { PageHeaderComponent } from '@app/components/app/page-header.component';
import { DeadlineRowComponent } from '@app/components/legal/deadline-row.component';
import { CaseDetailDrawerComponent } from '@app/components/legal/case-detail-drawer.component';
import { EmptyStateComponent } from '@app/components/ui/empty-state.component';

type Tab = DeadlineStatus | 'todos';
const TABS: Tab[] = ['pendente', 'cumprido', 'perdido', 'todos'];

@Component({
  selector: 'app-deadlines-page',
  standalone: true,
  imports: [TranslocoModule, PageHeaderComponent, DeadlineRowComponent, CaseDetailDrawerComponent, EmptyStateComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <ng-container *transloco="let t">
      <app-page-header [title]="t('deadlines.title')" [subtitle]="t('deadlines.subtitle')" [crumbs]="crumbs()" />

      <div class="mb-4 flex gap-1 overflow-x-auto border-b border-themed no-scrollbar">
        @for (s of tabs; track s) {
          <button
            type="button"
            (click)="tab.set(s)"
            [class]="
              '-mb-px inline-flex items-center gap-2 whitespace-nowrap border-b-2 px-4 py-2.5 text-sm font-medium transition ' +
              (tab() === s
                ? 'border-brand-500 text-brand-600 dark:text-brand-400'
                : 'border-transparent text-muted hover:border-gray-300 hover:text-body dark:hover:border-gray-700')
            "
          >
            {{ s === 'todos' ? t('common.all') : t('deadlineStatus.' + s) }}
            <span class="rounded-full bg-gray-100 px-2 py-0.5 text-xs text-gray-600 dark:bg-gray-800 dark:text-gray-300">
              {{ counts()[s] }}
            </span>
          </button>
        }
      </div>

      @if (list().length === 0) {
        <div class="surface-card rounded-2xl border">
          <app-empty-state icon="clock" [title]="t('deadlines.emptyTitle')" />
        </div>
      } @else {
        <div class="space-y-3">
          @for (d of list(); track d.id) {
            <app-deadline-row [deadline]="d" (done)="legal.markDeadlineDone($event)" (openCase)="openCase($event)" />
          }
        </div>
      }

      <app-case-detail-drawer [caseItem]="selected()" (closed)="selected.set(null)" />
    </ng-container>
  `,
})
export class DeadlinesPageComponent {
  protected legal = inject(LegalService);
  private transloco = inject(TranslocoService);

  protected readonly tabs = TABS;
  readonly tab = signal<Tab>('pendente');
  readonly selected = signal<Case | null>(null);

  readonly counts = computed<Record<Tab, number>>(() => {
    const ds = this.legal.deadlines();
    const c: Record<Tab, number> = { pendente: 0, cumprido: 0, perdido: 0, todos: ds.length };
    for (const d of ds) c[d.status] += 1;
    return c;
  });

  readonly list = computed(() => {
    const ds = this.legal.deadlines();
    const filtered = this.tab() === 'todos' ? ds : ds.filter((d) => d.status === this.tab());
    return [...filtered].sort((a, b) => +new Date(a.dueDate) - +new Date(b.dueDate));
  });

  readonly crumbs = computed<Crumb[]>(() => [
    { label: this.transloco.translate('appNav.dashboard'), href: '/app', icon: 'dashboard' },
    { label: this.transloco.translate('appNav.deadlines') },
  ]);

  openCase(caseId: string) {
    this.selected.set(CASE_BY_ID[caseId] ?? null);
  }

  constructor() {
    usePageTitle('appNav.deadlines');
  }
}
