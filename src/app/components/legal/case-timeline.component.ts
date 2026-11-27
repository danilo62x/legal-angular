import { ChangeDetectionStrategy, Component, Input, inject } from '@angular/core';
import { TranslocoModule, TranslocoService } from '@jsverse/transloco';
import { formatDate } from '@app/lib/format';
import type { Movement } from '@app/data/types';
import { IconComponent } from '@app/components/ui/icon-base.component';
import { EmptyStateComponent } from '@app/components/ui/empty-state.component';

/** Vertical timeline of case movements (andamentos), newest first. */
@Component({
  selector: 'app-case-timeline',
  standalone: true,
  imports: [TranslocoModule, IconComponent, EmptyStateComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <ng-container *transloco="let t">
      @if (movements.length === 0) {
        <app-empty-state icon="file-text" [title]="t('caseDetail.noMovements')" />
      } @else {
        <ol class="relative space-y-6 before:absolute before:left-[7px] before:top-1 before:h-full before:w-px before:bg-gray-200 dark:before:bg-gray-700">
          @for (m of movements; track m.id) {
            <li class="relative pl-8">
              <span
                [class]="
                  'absolute left-0 top-0.5 flex h-3.5 w-3.5 items-center justify-center rounded-full ring-4 ' +
                  (m.important
                    ? 'bg-brand-500 ring-brand-50 dark:ring-brand-500/15'
                    : 'bg-gray-300 ring-white dark:bg-gray-600 dark:ring-gray-dark')
                "
              ></span>
              <div class="flex flex-wrap items-center gap-2">
                <p class="text-sm font-semibold text-heading">{{ m.title }}</p>
                @if (m.important) {
                  <span class="inline-flex items-center gap-1 rounded-full bg-brand-50 px-2 py-0.5 text-[11px] font-medium text-brand-600 dark:bg-brand-500/15 dark:text-brand-400">
                    <app-icon name="star" [size]="11" [strokeWidth]="2.2" /> {{ t('caseDetail.milestone') }}
                  </span>
                }
              </div>
              <p class="mt-0.5 text-xs text-muted">{{ dateLabel(m.date) }}</p>
              <p class="mt-1.5 text-sm text-body">{{ m.description }}</p>
            </li>
          }
        </ol>
      }
    </ng-container>
  `,
})
export class CaseTimelineComponent {
  private transloco = inject(TranslocoService);

  @Input() movements: Movement[] = [];

  dateLabel(iso: string) {
    return formatDate(iso, this.transloco.getActiveLang());
  }
}
