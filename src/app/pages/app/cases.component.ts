import { ChangeDetectionStrategy, Component, TemplateRef, ViewChild, computed, inject, signal } from '@angular/core';
import { TranslocoModule, TranslocoService } from '@jsverse/transloco';
import { usePageTitle } from '@app/core/page-title';
import { LegalService } from '@app/core/services/legal.service';
import { filterCases } from '@app/data/query';
import { CLIENT_BY_ID, LAWYER_BY_ID } from '@app/data/mock';
import { formatCurrency } from '@app/lib/format';
import type { Case } from '@app/data/types';
import type { Crumb } from '@app/components/ui/breadcrumb.component';
import { PageHeaderComponent } from '@app/components/app/page-header.component';
import { DataTableComponent, type DataColumn } from '@app/components/ui/data-table.component';
import { EmptyStateComponent } from '@app/components/ui/empty-state.component';
import { FilterBarComponent } from '@app/components/legal/filter-bar.component';
import { AreaBadgeComponent } from '@app/components/legal/area-badge.component';
import { StatusPillComponent } from '@app/components/legal/status-pill.component';
import { CaseDetailDrawerComponent } from '@app/components/legal/case-detail-drawer.component';
import { CaseFormModalComponent } from '@app/components/legal/case-form-modal.component';

@Component({
  selector: 'app-cases-page',
  standalone: true,
  imports: [
    TranslocoModule,
    PageHeaderComponent,
    DataTableComponent,
    EmptyStateComponent,
    FilterBarComponent,
    AreaBadgeComponent,
    StatusPillComponent,
    CaseDetailDrawerComponent,
    CaseFormModalComponent,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <ng-container *transloco="let t">
      <app-page-header [title]="t('cases.title')" [subtitle]="t('cases.subtitle')" [crumbs]="crumbs()">
        <button
          type="button"
          (click)="formOpen.set(true)"
          class="focus-ring inline-flex h-10 items-center gap-2 rounded-lg bg-brand-500 px-4 text-sm font-medium text-white transition hover:bg-brand-600"
        >
          + {{ t('caseForm.title') }}
        </button>
      </app-page-header>

      <div class="space-y-4">
        <app-filter-bar />
        @if (rows().length === 0) {
          <div class="surface-card rounded-2xl border">
            <app-empty-state icon="gavel" [title]="t('cases.emptyTitle')" [description]="t('cases.emptyDesc')" />
          </div>
        } @else {
          <app-data-table [columns]="columns()" [data]="rows()" [pageSize]="10" [searchable]="false" />
        }
      </div>

      <app-case-detail-drawer [caseItem]="selected()" (closed)="selected.set(null)" />
      <app-case-form-modal [open]="formOpen()" (closed)="formOpen.set(false)" />
    </ng-container>

    <ng-template #matterCell let-c>
      <div class="min-w-0">
        <p class="truncate font-medium text-heading">{{ c.title }}</p>
        <p class="truncate font-mono text-xs text-muted">{{ c.number }}</p>
      </div>
    </ng-template>
    <ng-template #clientCell let-c>
      <div class="min-w-0">
        <p class="truncate text-body">{{ clientName(c) }}</p>
        <p class="truncate text-xs text-muted">{{ vsLabel }} {{ c.opposing }}</p>
      </div>
    </ng-template>
    <ng-template #areaCell let-c><app-area-badge [area]="c.area" /></ng-template>
    <ng-template #statusCell let-c><app-status-pill [status]="c.status" /></ng-template>
    <ng-template #responsibleCell let-c><span class="text-body">{{ lawyerName(c) }}</span></ng-template>
    <ng-template #valueCell let-c>
      <span class="font-medium tabular-nums text-heading">{{ c.value > 0 ? cur(c.value) : '—' }}</span>
    </ng-template>
    <ng-template #actionsCell let-c>
      <button
        type="button"
        (click)="selected.set(c)"
        class="focus-ring rounded-lg border border-themed px-3 py-1.5 text-xs font-medium text-body transition hover:bg-gray-50 dark:hover:bg-gray-800"
      >
        {{ detailsLabel }}
      </button>
    </ng-template>
  `,
})
export class CasesPageComponent {
  protected legal = inject(LegalService);
  private transloco = inject(TranslocoService);

  readonly selected = signal<Case | null>(null);
  readonly formOpen = signal(false);

  @ViewChild('matterCell', { static: true }) matterCell!: TemplateRef<{ $implicit: Case }>;
  @ViewChild('clientCell', { static: true }) clientCell!: TemplateRef<{ $implicit: Case }>;
  @ViewChild('areaCell', { static: true }) areaCell!: TemplateRef<{ $implicit: Case }>;
  @ViewChild('statusCell', { static: true }) statusCell!: TemplateRef<{ $implicit: Case }>;
  @ViewChild('responsibleCell', { static: true }) responsibleCell!: TemplateRef<{ $implicit: Case }>;
  @ViewChild('valueCell', { static: true }) valueCell!: TemplateRef<{ $implicit: Case }>;
  @ViewChild('actionsCell', { static: true }) actionsCell!: TemplateRef<{ $implicit: Case }>;

  readonly rows = computed(() => filterCases(this.legal.cases(), this.legal.filters()));

  readonly crumbs = computed<Crumb[]>(() => [
    { label: this.transloco.translate('appNav.dashboard'), href: '/app', icon: 'dashboard' },
    { label: this.transloco.translate('appNav.cases') },
  ]);

  readonly columns = computed<DataColumn<Case>[]>(() => {
    const t = (k: string) => this.transloco.translate(k);
    return [
      { key: 'title', header: t('caseTable.matter'), cell: this.matterCell },
      { key: 'client', header: t('caseTable.client'), accessor: (c) => CLIENT_BY_ID[c.clientId]?.name ?? '', cell: this.clientCell },
      { key: 'area', header: t('caseTable.area'), cell: this.areaCell },
      { key: 'status', header: t('caseTable.status'), cell: this.statusCell },
      { key: 'responsible', header: t('caseTable.responsible'), accessor: (c) => LAWYER_BY_ID[c.responsibleId]?.name ?? '', cell: this.responsibleCell },
      { key: 'value', header: t('caseTable.value'), cell: this.valueCell },
      { key: 'actions', header: '', sortable: false, cell: this.actionsCell },
    ];
  });

  get vsLabel() {
    return this.transloco.translate('caseTable.vs');
  }
  get detailsLabel() {
    return this.transloco.translate('common.details');
  }

  clientName(c: Case) {
    return CLIENT_BY_ID[c.clientId]?.name ?? '—';
  }
  lawyerName(c: Case) {
    return LAWYER_BY_ID[c.responsibleId]?.name ?? '—';
  }
  cur(v: number) {
    return formatCurrency(v, this.transloco.getActiveLang());
  }

  constructor() {
    usePageTitle('appNav.cases');
  }
}
