import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { TranslocoModule, TranslocoService } from '@jsverse/transloco';
import { usePageTitle } from '@app/core/page-title';
import { LegalService } from '@app/core/services/legal.service';
import { monthHearings, upcomingHearings, weekHearings } from '@app/data/query';
import { CASE_BY_ID } from '@app/data/mock';
import type { Case } from '@app/data/types';
import type { Crumb } from '@app/components/ui/breadcrumb.component';
import { PageHeaderComponent } from '@app/components/app/page-header.component';
import { HearingCardComponent } from '@app/components/legal/hearing-card.component';
import { CaseDetailDrawerComponent } from '@app/components/legal/case-detail-drawer.component';
import { HearingFormModalComponent } from '@app/components/legal/hearing-form-modal.component';
import { EmptyStateComponent } from '@app/components/ui/empty-state.component';

type View = 'week' | 'month' | 'all';

@Component({
  selector: 'app-hearings-page',
  standalone: true,
  imports: [
    TranslocoModule,
    PageHeaderComponent,
    HearingCardComponent,
    CaseDetailDrawerComponent,
    HearingFormModalComponent,
    EmptyStateComponent,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <ng-container *transloco="let t">
      <app-page-header [title]="t('hearings.title')" [subtitle]="t('hearings.subtitle')" [crumbs]="crumbs()">
        <button
          type="button"
          (click)="formOpen.set(true)"
          class="focus-ring inline-flex h-10 items-center gap-2 rounded-lg bg-brand-500 px-4 text-sm font-medium text-white transition hover:bg-brand-600"
        >
          + {{ t('hearingForm.title') }}
        </button>
      </app-page-header>

      <div class="mb-4 inline-flex rounded-lg border border-themed p-1">
        @for (v of views; track v.key) {
          <button
            type="button"
            (click)="view.set(v.key)"
            [class]="
              'rounded-md px-4 py-1.5 text-sm font-medium transition ' +
              (view() === v.key ? 'bg-brand-500 text-white' : 'text-muted hover:text-body')
            "
          >
            {{ t(v.labelKey) }}
          </button>
        }
      </div>

      @if (list().length === 0) {
        <div class="surface-card rounded-2xl border">
          <app-empty-state icon="calendar" [title]="t('hearings.emptyTitle')" [description]="t('hearings.emptyDesc')" />
        </div>
      } @else {
        <div class="grid gap-4 md:grid-cols-2">
          @for (h of list(); track h.id) {
            <app-hearing-card [hearing]="h" (openCase)="openCase($event)" />
          }
        </div>
      }

      <app-case-detail-drawer [caseItem]="selected()" (closed)="selected.set(null)" />
      <app-hearing-form-modal [open]="formOpen()" (closed)="formOpen.set(false)" />
    </ng-container>
  `,
})
export class HearingsPageComponent {
  protected legal = inject(LegalService);
  private transloco = inject(TranslocoService);

  readonly view = signal<View>('week');
  readonly selected = signal<Case | null>(null);
  readonly formOpen = signal(false);

  protected readonly views: { key: View; labelKey: string }[] = [
    { key: 'week', labelKey: 'hearings.week' },
    { key: 'month', labelKey: 'hearings.month' },
    { key: 'all', labelKey: 'hearings.upcoming' },
  ];

  readonly list = computed(() => {
    const h = this.legal.hearings();
    if (this.view() === 'week') return weekHearings(h);
    if (this.view() === 'month') return monthHearings(h);
    return upcomingHearings(h);
  });

  readonly crumbs = computed<Crumb[]>(() => [
    { label: this.transloco.translate('appNav.dashboard'), href: '/app', icon: 'dashboard' },
    { label: this.transloco.translate('appNav.hearings') },
  ]);

  openCase(caseId: string) {
    this.selected.set(CASE_BY_ID[caseId] ?? null);
  }

  constructor() {
    usePageTitle('appNav.hearings');
  }
}
