import { ChangeDetectionStrategy, Component, Input, inject } from '@angular/core';
import { TranslocoService } from '@jsverse/transloco';
import { daysUntil, formatDate } from '@app/lib/format';
import { IconComponent } from '@app/components/ui/icon-base.component';

/**
 * Highlights a deadline's urgency: overdue (red), due soon <=3d (warning),
 * otherwise muted. Shows a relative label ("em 2d" / "1d em atraso").
 */
@Component({
  selector: 'app-due-date-badge',
  standalone: true,
  imports: [IconComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <span class="inline-flex items-center gap-2">
      <span [class]="'inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-medium ' + tone">
        <app-icon [name]="icon" [size]="12" [strokeWidth]="2.2" />
        {{ label }}
      </span>
      @if (showDate) { <span class="text-xs text-muted">{{ dateLabel }}</span> }
    </span>
  `,
})
export class DueDateBadgeComponent {
  private transloco = inject(TranslocoService);

  /** ISO due date */
  @Input({ required: true }) date!: string;
  /** show the absolute date alongside the relative label */
  @Input() showDate = true;

  get days() {
    return daysUntil(this.date);
  }

  get tone() {
    const days = this.days;
    if (days < 0) return 'bg-error-50 text-error-600 dark:bg-error-500/15 dark:text-error-500';
    if (days <= 3) return 'bg-warning-50 text-warning-700 dark:bg-warning-500/15 dark:text-warning-500';
    return 'bg-gray-100 text-gray-700 dark:bg-gray-800 dark:text-gray-300';
  }

  get icon() {
    return this.days < 0 ? 'alert-triangle' : 'clock';
  }

  get label() {
    const days = this.days;
    if (days < 0) return this.transloco.translate('due.overdueBy', { days: Math.abs(days) });
    if (days === 0) return this.transloco.translate('due.today');
    return this.transloco.translate('due.inDays', { days });
  }

  get dateLabel() {
    return formatDate(this.date, this.transloco.getActiveLang());
  }
}
