import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { TranslocoModule, TranslocoService } from '@jsverse/transloco';
import { usePageTitle } from '@app/core/page-title';
import { LegalService } from '@app/core/services/legal.service';
import { clientFees, receivableFees } from '@app/data/query';
import { formatCurrency, formatDate } from '@app/lib/format';
import type { Case, Client } from '@app/data/types';
import type { Crumb } from '@app/components/ui/breadcrumb.component';
import { PageHeaderComponent } from '@app/components/app/page-header.component';
import { ClientCardComponent } from '@app/components/legal/client-card.component';
import { StatusPillComponent } from '@app/components/legal/status-pill.component';
import { AreaBadgeComponent } from '@app/components/legal/area-badge.component';
import { ClientFormModalComponent } from '@app/components/legal/client-form-modal.component';
import { CaseDetailDrawerComponent } from '@app/components/legal/case-detail-drawer.component';
import { DrawerComponent } from '@app/components/ui/drawer.component';
import { BadgeComponent } from '@app/components/ui/badge.component';
import { IconComponent } from '@app/components/ui/icon-base.component';
import { EmptyStateComponent } from '@app/components/ui/empty-state.component';

@Component({
  selector: 'app-clients-page',
  standalone: true,
  imports: [
    TranslocoModule,
    PageHeaderComponent,
    ClientCardComponent,
    StatusPillComponent,
    AreaBadgeComponent,
    ClientFormModalComponent,
    CaseDetailDrawerComponent,
    DrawerComponent,
    BadgeComponent,
    IconComponent,
    EmptyStateComponent,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <ng-container *transloco="let t">
      <app-page-header [title]="t('clients.title')" [subtitle]="t('clients.subtitle')" [crumbs]="crumbs()">
        <button
          type="button"
          (click)="formOpen.set(true)"
          class="focus-ring inline-flex h-10 items-center gap-2 rounded-lg bg-brand-500 px-4 text-sm font-medium text-white transition hover:bg-brand-600"
        >
          + {{ t('clientForm.title') }}
        </button>
      </app-page-header>

      <div class="mb-4 relative max-w-sm">
        <span class="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-muted">
          <app-icon name="search" [size]="16" />
        </span>
        <input
          [value]="query()"
          (input)="query.set($any($event.target).value)"
          [placeholder]="t('clients.searchPh')"
          class="focus-ring h-10 w-full rounded-lg border border-themed bg-transparent py-2 pr-3 pl-9 text-sm text-body"
        />
      </div>

      @if (rows().length === 0) {
        <div class="surface-card rounded-2xl border">
          <app-empty-state icon="users" [title]="t('clients.emptyTitle')" />
        </div>
      } @else {
        <div class="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          @for (c of rows(); track c.id) {
            <app-client-card [client]="c" [caseCount]="caseCount(c.id)" (cardClick)="selected.set($event)" />
          }
        </div>
      }

      <app-drawer [open]="!!selected()" (closed)="selected.set(null)" [title]="t('clients.fileTitle')" width="max-w-lg">
        @if (selected(); as cl) {
          <div class="space-y-6">
            <div>
              <div class="flex items-center gap-2">
                <h2 class="text-lg font-bold text-heading">{{ cl.name }}</h2>
                <app-badge [color]="cl.kind === 'pj' ? 'brand' : 'gray'">{{ 'clientKind.' + cl.kind | transloco }}</app-badge>
              </div>
              <p class="mt-1 text-sm text-muted">{{ cl.document }}</p>
              <div class="mt-3 grid grid-cols-2 gap-3 text-sm">
                <p class="flex items-center gap-2 text-body"><app-icon name="mail" [size]="14" /> {{ cl.email }}</p>
                <p class="flex items-center gap-2 text-body"><app-icon name="phone" [size]="14" /> {{ cl.phone }}</p>
                <p class="flex items-center gap-2 text-body"><app-icon name="map-pin" [size]="14" /> {{ cl.city }}</p>
                <p class="flex items-center gap-2 text-body"><app-icon name="calendar" [size]="14" /> {{ t('clients.since', { date: date(cl.since) }) }}</p>
              </div>
            </div>

            <div>
              <h3 class="mb-2 text-sm font-semibold text-heading">{{ t('clients.casesTitle') }}</h3>
              @if (clientCases().length === 0) {
                <p class="text-sm text-muted">{{ t('clients.noCases') }}</p>
              } @else {
                <div class="space-y-2">
                  @for (c of clientCases(); track c.id) {
                    <button
                      type="button"
                      (click)="openCaseItem.set(c)"
                      class="flex w-full items-center gap-3 rounded-xl border border-themed p-3 text-left transition hover:bg-gray-50 dark:hover:bg-white/5"
                    >
                      <div class="min-w-0 flex-1">
                        <p class="truncate text-sm font-medium text-heading">{{ c.title }}</p>
                        <p class="truncate font-mono text-xs text-muted">{{ c.number }}</p>
                      </div>
                      <app-area-badge [area]="c.area" [icon]="false" />
                      <app-status-pill [status]="c.status" />
                    </button>
                  }
                </div>
              }
            </div>

            <div>
              <div class="mb-2 flex items-center justify-between">
                <h3 class="text-sm font-semibold text-heading">{{ t('clients.billingTitle') }}</h3>
                <span class="text-xs text-muted">{{ t('clients.openFees', { value: cur(openBilling()) }) }}</span>
              </div>
              @if (clientBilling().length === 0) {
                <p class="text-sm text-muted">{{ t('clients.noFees') }}</p>
              } @else {
                <div class="space-y-2">
                  @for (f of clientBilling(); track f.id) {
                    <div class="flex items-center justify-between rounded-xl border border-themed p-3 text-sm">
                      <span class="text-body">{{ 'feeKind.' + f.kind | transloco }}</span>
                      <span class="flex items-center gap-3">
                        <span class="font-medium tabular-nums text-heading">{{ cur(f.amount) }}</span>
                        <app-badge [color]="f.status === 'pago' ? 'success' : f.status === 'atrasado' ? 'error' : 'warning'">
                          {{ 'feeStatus.' + f.status | transloco }}
                        </app-badge>
                      </span>
                    </div>
                  }
                </div>
              }
            </div>
          </div>
        }
      </app-drawer>

      <app-case-detail-drawer [caseItem]="openCaseItem()" (closed)="openCaseItem.set(null)" />
      <app-client-form-modal [open]="formOpen()" (closed)="formOpen.set(false)" />
    </ng-container>
  `,
})
export class ClientsPageComponent {
  protected legal = inject(LegalService);
  private transloco = inject(TranslocoService);

  readonly query = signal('');
  readonly formOpen = signal(false);
  readonly selected = signal<Client | null>(null);
  readonly openCaseItem = signal<Case | null>(null);

  private caseCountMap = computed(() => {
    const map = new Map<string, number>();
    for (const c of this.legal.cases()) map.set(c.clientId, (map.get(c.clientId) ?? 0) + 1);
    return map;
  });

  readonly rows = computed(() => {
    const q = this.query().trim().toLowerCase();
    return this.legal.clients().filter((c) => !q || c.name.toLowerCase().includes(q) || c.document.includes(q));
  });

  readonly clientCases = computed(() => {
    const sel = this.selected();
    return sel ? this.legal.cases().filter((c) => c.clientId === sel.id) : [];
  });
  readonly clientBilling = computed(() => {
    const sel = this.selected();
    return sel ? clientFees(this.legal.fees(), sel.id) : [];
  });
  readonly openBilling = computed(() => receivableFees(this.clientBilling()));

  readonly crumbs = computed<Crumb[]>(() => [
    { label: this.transloco.translate('appNav.dashboard'), href: '/app', icon: 'dashboard' },
    { label: this.transloco.translate('appNav.clients') },
  ]);

  caseCount(clientId: string) {
    return this.caseCountMap().get(clientId) ?? 0;
  }
  cur(v: number) {
    return formatCurrency(v, this.transloco.getActiveLang());
  }
  date(iso: string) {
    return formatDate(iso, this.transloco.getActiveLang());
  }

  constructor() {
    usePageTitle('appNav.clients');
  }
}
