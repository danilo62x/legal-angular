import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { TranslocoModule, TranslocoService } from '@jsverse/transloco';
import type { ApexOptions } from 'apexcharts';
import { usePageTitle } from '@app/core/page-title';
import { LegalService } from '@app/core/services/legal.service';
import {
  casesByArea,
  metrics,
  movementsSeries,
  upcomingDeadlines,
  weekHearings,
} from '@app/data/query';
import { formatCurrency, formatCompactCurrency } from '@app/lib/format';
import type { Case } from '@app/data/types';
import { CASE_BY_ID } from '@app/data/mock';
import { PageHeaderComponent } from '@app/components/app/page-header.component';
import { KpiCardComponent } from '@app/components/legal/kpi-card.component';
import { DeadlineRowComponent } from '@app/components/legal/deadline-row.component';
import { HearingCardComponent } from '@app/components/legal/hearing-card.component';
import { CaseDetailDrawerComponent } from '@app/components/legal/case-detail-drawer.component';
import { CaseFormModalComponent } from '@app/components/legal/case-form-modal.component';
import { ApexChartComponent } from '@app/components/ui/apex-chart.component';
import { EmptyStateComponent } from '@app/components/ui/empty-state.component';

const AREA_COLORS = ['#465fff', '#12b76a', '#f04438', '#f79009', '#0ba5ec'];

@Component({
  selector: 'app-dashboard-page',
  standalone: true,
  imports: [
    TranslocoModule,
    PageHeaderComponent,
    KpiCardComponent,
    DeadlineRowComponent,
    HearingCardComponent,
    CaseDetailDrawerComponent,
    CaseFormModalComponent,
    ApexChartComponent,
    EmptyStateComponent,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <ng-container *transloco="let t">
      <app-page-header [title]="t('dashboard.title')" [subtitle]="t('dashboard.subtitle')">
        <button
          type="button"
          (click)="formOpen.set(true)"
          class="focus-ring inline-flex h-10 items-center gap-2 rounded-lg bg-brand-500 px-4 text-sm font-medium text-white transition hover:bg-brand-600"
        >
          + {{ t('caseForm.title') }}
        </button>
      </app-page-header>

      <div class="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <app-kpi-card [title]="t('dashboard.activeCases')" [value]="m().activeCases + ''" icon="gavel" accent="brand" [hint]="t('dashboard.ofTotal', { n: m().totalCases })" />
        <app-kpi-card [title]="t('dashboard.upcomingDeadlines')" [value]="m().upcomingDeadlines + ''" icon="clock" accent="warning" [hint]="t('dashboard.next14d')" />
        <app-kpi-card [title]="t('dashboard.weekHearings')" [value]="m().weekHearings + ''" icon="calendar" accent="info" [hint]="t('dashboard.thisWeek')" />
        <app-kpi-card [title]="t('dashboard.receivableFees')" [value]="cur(m().receivableFees, true)" icon="dollar" accent="success" [hint]="t('dashboard.openFees')" />
      </div>

      <div class="mt-6 grid gap-6 lg:grid-cols-3">
        <div class="surface-card rounded-2xl border p-5 shadow-theme-sm lg:col-span-2">
          <h3 class="mb-4 text-base font-semibold text-heading">{{ t('dashboard.movementsByPeriod') }}</h3>
          <app-apex-chart type="area" [series]="areaSeries()" [options]="areaOptions()" [height]="300" />
        </div>

        <div class="surface-card rounded-2xl border p-5 shadow-theme-sm">
          <h3 class="mb-4 text-base font-semibold text-heading">{{ t('dashboard.casesByArea') }}</h3>
          @if (donutSeries().length > 0) {
            <app-apex-chart type="donut" [series]="donutSeries()" [options]="donutOptions()" [height]="320" />
          } @else {
            <app-empty-state icon="pie-chart" [title]="t('common.noResults')" />
          }
        </div>
      </div>

      <div class="mt-6 grid gap-6 lg:grid-cols-2">
        <div class="surface-card rounded-2xl border p-5 shadow-theme-sm">
          <div class="mb-3 flex items-center justify-between">
            <h3 class="text-base font-semibold text-heading">{{ t('dashboard.upcomingDeadlinesTitle') }}</h3>
            <span class="text-xs text-muted">{{ t('dashboard.overdueCount', { n: m().overdueDeadlines }) }}</span>
          </div>
          @if (upcoming().length > 0) {
            <div class="space-y-3">
              @for (d of upcoming(); track d.id) {
                <app-deadline-row [deadline]="d" (done)="legal.markDeadlineDone($event)" (openCase)="openCase($event)" />
              }
            </div>
          } @else {
            <app-empty-state icon="check-circle" [title]="t('dashboard.allClear')" />
          }
        </div>

        <div class="surface-card rounded-2xl border p-5 shadow-theme-sm">
          <h3 class="mb-3 text-base font-semibold text-heading">{{ t('dashboard.weekHearingsTitle') }}</h3>
          @if (week().length > 0) {
            <div class="space-y-3">
              @for (h of week(); track h.id) {
                <app-hearing-card [hearing]="h" (openCase)="openCase($event)" />
              }
            </div>
          } @else {
            <app-empty-state icon="calendar" [title]="t('dashboard.noHearings')" />
          }
        </div>
      </div>

      <p class="mt-6 text-center text-xs text-muted">{{ t('dashboard.feesTotal', { value: cur(m().receivableFees) }) }}</p>

      <app-case-detail-drawer [caseItem]="selected()" (closed)="selected.set(null)" />
      <app-case-form-modal [open]="formOpen()" (closed)="formOpen.set(false)" />
    </ng-container>
  `,
})
export class DashboardPageComponent {
  protected legal = inject(LegalService);
  private transloco = inject(TranslocoService);
  private langSig = signal(this.transloco.getActiveLang());

  readonly selected = signal<Case | null>(null);
  readonly formOpen = signal(false);

  readonly m = computed(() => metrics(this.legal.cases(), this.legal.deadlines(), this.legal.hearings(), this.legal.fees()));
  readonly byArea = computed(() => casesByArea(this.legal.cases()));
  readonly series = computed(() => movementsSeries(this.legal.movements()));
  readonly upcoming = computed(() => upcomingDeadlines(this.legal.deadlines()).slice(0, 5));
  readonly week = computed(() => weekHearings(this.legal.hearings()).slice(0, 4));

  readonly donutSeries = computed(() => this.byArea().map((s) => s.count));
  readonly donutOptions = computed<ApexOptions>(() => ({
    labels: this.byArea().map((s) => this.transloco.translate('area.' + s.area)),
    colors: AREA_COLORS,
    legend: { position: 'bottom' },
    plotOptions: { pie: { donut: { size: '68%' } } },
    dataLabels: { enabled: true, formatter: (v: number) => `${Math.round(v)}%` },
  }));

  readonly areaSeries = computed<ApexOptions['series']>(() => [
    { name: this.transloco.translate('dashboard.movements'), data: this.series().map((p) => p.value) },
  ]);
  readonly areaOptions = computed<ApexOptions>(() => {
    const lang = this.langSig();
    return {
      chart: { type: 'area', sparkline: { enabled: false } },
      colors: ['#465fff'],
      fill: { type: 'gradient', gradient: { shadeIntensity: 1, opacityFrom: 0.4, opacityTo: 0.05 } },
      xaxis: {
        categories: this.series().map((p) =>
          new Intl.DateTimeFormat(lang, { month: 'short' }).format(new Date(p.date))
        ),
      },
      yaxis: { labels: { formatter: (v: number) => String(Math.round(v)) } },
      tooltip: { y: { formatter: (v: number) => `${Math.round(v)} ${this.transloco.translate('dashboard.movementsUnit')}` } },
    };
  });

  constructor() {
    usePageTitle('appNav.dashboard');
    this.transloco.langChanges$.subscribe((l) => this.langSig.set(l));
  }

  cur(v: number, compact = false) {
    return compact ? formatCompactCurrency(v, this.langSig()) : formatCurrency(v, this.langSig());
  }

  openCase(caseId: string) {
    this.selected.set(CASE_BY_ID[caseId] ?? this.legal.cases().find((c) => c.id === caseId) ?? null);
  }
}
