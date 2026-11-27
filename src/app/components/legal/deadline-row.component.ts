import { ChangeDetectionStrategy, Component, EventEmitter, Input, Output } from '@angular/core';
import { TranslocoModule } from '@jsverse/transloco';
import type { Deadline } from '@app/data/types';
import { CASE_BY_ID, CLIENT_BY_ID, LAWYER_BY_ID } from '@app/data/mock';
import { DueDateBadgeComponent } from './due-date-badge.component';
import { IconComponent } from '@app/components/ui/icon-base.component';
import { BadgeComponent } from '@app/components/ui/badge.component';

/** A deadline list row with urgency badge and a "mark done" action. */
@Component({
  selector: 'app-deadline-row',
  standalone: true,
  imports: [TranslocoModule, DueDateBadgeComponent, IconComponent, BadgeComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="surface-card flex flex-wrap items-center gap-4 rounded-xl border p-4" *transloco="let t">
      <span
        [class]="
          'flex h-10 w-10 shrink-0 items-center justify-center rounded-lg ' +
          (deadline.status === 'cumprido'
            ? 'bg-success-50 text-success-600 dark:bg-success-500/15'
            : deadline.status === 'perdido'
              ? 'bg-error-50 text-error-500 dark:bg-error-500/15'
              : 'bg-brand-50 text-brand-500 dark:bg-brand-500/15')
        "
      >
        <app-icon [name]="deadline.status === 'cumprido' ? 'check-circle' : 'clock'" [size]="18" />
      </span>

      <div class="min-w-0 flex-1">
        <button
          type="button"
          (click)="openCase.emit(deadline.caseId)"
          class="truncate text-left text-sm font-semibold text-heading hover:text-brand-600"
        >
          {{ deadline.type }}
        </button>
        <p class="truncate text-xs text-muted">{{ caseNumber }} · {{ clientName }} · {{ lawyerName }}</p>
      </div>

      <div class="flex shrink-0 items-center gap-3">
        @if (deadline.status === 'pendente') {
          <app-due-date-badge [date]="deadline.dueDate" />
          <button
            type="button"
            (click)="done.emit(deadline.id)"
            class="focus-ring inline-flex h-9 items-center gap-1.5 rounded-lg bg-brand-500 px-3 text-xs font-medium text-white transition hover:bg-brand-600"
          >
            <app-icon name="check" [size]="14" [strokeWidth]="2.4" /> {{ t('deadlines.markDone') }}
          </button>
        } @else {
          <app-badge [color]="deadline.status === 'cumprido' ? 'success' : 'error'">
            {{ 'deadlineStatus.' + deadline.status | transloco }}
          </app-badge>
        }
      </div>
    </div>
  `,
})
export class DeadlineRowComponent {
  @Input({ required: true }) deadline!: Deadline;
  @Output() done = new EventEmitter<string>();
  @Output() openCase = new EventEmitter<string>();

  get caseNumber() {
    return CASE_BY_ID[this.deadline.caseId]?.number ?? '';
  }
  get clientName() {
    const c = CASE_BY_ID[this.deadline.caseId];
    return (c ? CLIENT_BY_ID[c.clientId]?.name : undefined) ?? '—';
  }
  get lawyerName() {
    return LAWYER_BY_ID[this.deadline.responsibleId]?.name ?? '—';
  }
}
