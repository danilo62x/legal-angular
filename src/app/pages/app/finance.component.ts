import { ChangeDetectionStrategy, Component, TemplateRef, ViewChild, computed, inject, signal } from '@angular/core';
import { TranslocoModule, TranslocoService } from '@jsverse/transloco';
import { usePageTitle } from '@app/core/page-title';
import { LegalService } from '@app/core/services/legal.service';
import { overdueFees, paidFees, receivableFees } from '@app/data/query';
import { CASE_BY_ID, CLIENT_BY_ID } from '@app/data/mock';
import { formatCurrency, formatDate } from '@app/lib/format';
import type { Fee, FeeStatus } from '@app/data/types';
import type { Crumb } from '@app/components/ui/breadcrumb.component';
import { PageHeaderComponent } from '@app/components/app/page-header.component';
import { KpiCardComponent } from '@app/components/legal/kpi-card.component';
import { DataTableComponent, type DataColumn } from '@app/components/ui/data-table.component';
import { BadgeComponent } from '@app/components/ui/badge.component';

const STATUS_COLOR: Record<FeeStatus, 'success' | 'warning' | 'error'> = {
  pago: 'success',
  pendente: 'warning',
  atrasado: 'error',
};

const STATUSES: FeeStatus[] = ['pago', 'pendente', 'atrasado'];

@Component({
  selector: 'app-finance-page',
  standalone: true,
  imports: [TranslocoModule, PageHeaderComponent, KpiCardComponent, DataTableComponent, BadgeComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <ng-container *transloco="let t">
      <app-page-header [title]="t('finance.title')" [subtitle]="t('finance.subtitle')" [crumbs]="crumbs()" />

      <div class="grid gap-4 sm:grid-cols-3">
        <app-kpi-card [title]="t('finance.receivable')" [value]="cur(receivable())" icon="dollar" accent="warning" [hint]="t('finance.openFees')" />
        <app-kpi-card [title]="t('finance.paid')" [value]="cur(paid())" icon="check-circle" accent="success" [hint]="t('finance.settled')" />
        <app-kpi-card [title]="t('finance.overdue')" [value]="cur(overdue())" icon="alert-triangle" accent="error" [hint]="t('finance.needsAttention')" />
      </div>

      <div class="mt-6 mb-4 inline-flex rounded-lg border border-themed p-1">
        <button
          type="button"
          (click)="statusFilter.set('')"
          [class]="'rounded-md px-4 py-1.5 text-sm font-medium transition ' + (statusFilter() === '' ? 'bg-brand-500 text-white' : 'text-muted hover:text-body')"
        >
          {{ t('common.all') }}
        </button>
        @for (s of statuses; track s) {
          <button
            type="button"
            (click)="statusFilter.set(s)"
            [class]="'rounded-md px-4 py-1.5 text-sm font-medium transition ' + (statusFilter() === s ? 'bg-brand-500 text-white' : 'text-muted hover:text-body')"
          >
            {{ 'feeStatus.' + s | transloco }}
          </button>
        }
      </div>

      <app-data-table [columns]="columns()" [data]="rows()" [pageSize]="10" [searchable]="false" />
    </ng-container>

    <ng-template #clientCell let-f>
      <div class="min-w-0">
        <p class="truncate font-medium text-heading">{{ clientName(f) }}</p>
        <p class="truncate text-xs text-muted">{{ caseTitle(f) }}</p>
      </div>
    </ng-template>
    <ng-template #kindCell let-f><span class="text-body">{{ 'feeKind.' + f.kind | transloco }}</span></ng-template>
    <ng-template #dueCell let-f><span class="text-body">{{ date(f.dueDate) }}</span></ng-template>
    <ng-template #statusCell let-f>
      <app-badge [color]="statusColor(f.status)">{{ 'feeStatus.' + f.status | transloco }}</app-badge>
    </ng-template>
    <ng-template #amountCell let-f>
      <span class="font-semibold tabular-nums text-heading">{{ cur(f.amount) }}</span>
    </ng-template>
  `,
})
export class FinancePageComponent {
  protected legal = inject(LegalService);
  private transloco = inject(TranslocoService);

  protected readonly statuses = STATUSES;
  readonly statusFilter = signal<FeeStatus | ''>('');

  @ViewChild('clientCell', { static: true }) clientCell!: TemplateRef<{ $implicit: Fee }>;
  @ViewChild('kindCell', { static: true }) kindCell!: TemplateRef<{ $implicit: Fee }>;
  @ViewChild('dueCell', { static: true }) dueCell!: TemplateRef<{ $implicit: Fee }>;
  @ViewChild('statusCell', { static: true }) statusCell!: TemplateRef<{ $implicit: Fee }>;
  @ViewChild('amountCell', { static: true }) amountCell!: TemplateRef<{ $implicit: Fee }>;

  readonly receivable = computed(() => receivableFees(this.legal.fees()));
  readonly paid = computed(() => paidFees(this.legal.fees()));
  readonly overdue = computed(() => overdueFees(this.legal.fees()));

  readonly rows = computed(() => {
    const f = this.legal.fees();
    return this.statusFilter() ? f.filter((x) => x.status === this.statusFilter()) : f;
  });

  readonly columns = computed<DataColumn<Fee>[]>(() => {
    const t = (k: string) => this.transloco.translate(k);
    return [
      { key: 'client', header: t('finance.client'), accessor: (f) => CLIENT_BY_ID[f.clientId]?.name ?? '', cell: this.clientCell },
      { key: 'kind', header: t('finance.kind'), cell: this.kindCell },
      { key: 'dueDate', header: t('finance.dueDate'), cell: this.dueCell },
      { key: 'status', header: t('finance.status'), cell: this.statusCell },
      { key: 'amount', header: t('finance.amount'), cell: this.amountCell },
    ];
  });

  readonly crumbs = computed<Crumb[]>(() => [
    { label: this.transloco.translate('appNav.dashboard'), href: '/app', icon: 'dashboard' },
    { label: this.transloco.translate('appNav.fees') },
  ]);

  clientName(f: Fee) {
    return CLIENT_BY_ID[f.clientId]?.name ?? '—';
  }
  caseTitle(f: Fee) {
    return CASE_BY_ID[f.caseId]?.title ?? '—';
  }
  statusColor(s: FeeStatus) {
    return STATUS_COLOR[s];
  }
  cur(v: number) {
    return formatCurrency(v, this.transloco.getActiveLang());
  }
  date(iso: string) {
    return formatDate(iso, this.transloco.getActiveLang());
  }

  constructor() {
    usePageTitle('appNav.fees');
  }
}
