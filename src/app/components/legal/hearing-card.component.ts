import { ChangeDetectionStrategy, Component, EventEmitter, Input, Output, inject } from '@angular/core';
import { TranslocoModule, TranslocoService } from '@jsverse/transloco';
import { formatDate, formatTime } from '@app/lib/format';
import type { Hearing } from '@app/data/types';
import { CASE_BY_ID, CLIENT_BY_ID } from '@app/data/mock';
import { IconComponent } from '@app/components/ui/icon-base.component';
import { BadgeComponent } from '@app/components/ui/badge.component';

/** A hearing card showing the date block, type, location and linked case. */
@Component({
  selector: 'app-hearing-card',
  standalone: true,
  imports: [TranslocoModule, IconComponent, BadgeComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="surface-card flex items-stretch gap-4 rounded-xl border p-4" *transloco="let t">
      <div class="flex w-16 shrink-0 flex-col items-center justify-center rounded-lg bg-brand-50 py-2 text-brand-600 dark:bg-brand-500/15 dark:text-brand-400">
        <span class="text-xs font-medium uppercase">{{ monthLabel }}</span>
        <span class="text-2xl font-bold leading-none">{{ day }}</span>
        <span class="mt-0.5 text-[11px] font-medium">{{ timeLabel }}</span>
      </div>

      <div class="min-w-0 flex-1">
        <div class="flex flex-wrap items-center gap-2">
          <app-badge color="brand">{{ 'hearingType.' + hearing.type | transloco }}</app-badge>
          @if (hearing.online) {
            <app-badge color="success" icon="globe">{{ t('hearings.online') }}</app-badge>
          }
        </div>
        <button
          type="button"
          (click)="openCase.emit(hearing.caseId)"
          class="mt-2 block truncate text-left text-sm font-semibold text-heading hover:text-brand-600"
        >
          {{ caseTitle }}
        </button>
        <p class="truncate text-xs text-muted">{{ clientName }}</p>
        <p class="mt-1 flex items-center gap-1.5 text-xs text-muted">
          <app-icon name="map-pin" [size]="13" /> {{ hearing.location }}
        </p>
        <p class="mt-0.5 text-xs text-muted">{{ dateLabel }}</p>
      </div>
    </div>
  `,
})
export class HearingCardComponent {
  private transloco = inject(TranslocoService);

  @Input({ required: true }) hearing!: Hearing;
  @Output() openCase = new EventEmitter<string>();

  private get d() {
    return new Date(this.hearing.datetime);
  }
  get monthLabel() {
    return new Intl.DateTimeFormat(this.transloco.getActiveLang(), { month: 'short' }).format(this.d);
  }
  get day() {
    return this.d.getDate();
  }
  get timeLabel() {
    return formatTime(this.hearing.datetime, this.transloco.getActiveLang());
  }
  get dateLabel() {
    return formatDate(this.hearing.datetime, this.transloco.getActiveLang());
  }
  get caseTitle() {
    return CASE_BY_ID[this.hearing.caseId]?.title ?? '—';
  }
  get clientName() {
    const c = CASE_BY_ID[this.hearing.caseId];
    return (c ? CLIENT_BY_ID[c.clientId]?.name : undefined) ?? '—';
  }
}
