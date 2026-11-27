import { ChangeDetectionStrategy, Component, EventEmitter, Input, Output, inject } from '@angular/core';
import { TranslocoService } from '@jsverse/transloco';
import { formatCurrency } from '@app/lib/format';
import type { Case } from '@app/data/types';
import { CLIENT_BY_ID, LAWYER_BY_ID } from '@app/data/mock';
import { AreaBadgeComponent } from './area-badge.component';
import { StatusPillComponent } from './status-pill.component';
import { IconComponent } from '@app/components/ui/icon-base.component';

/** Compact case summary row, used in lists and dashboards. */
@Component({
  selector: 'app-case-row',
  standalone: true,
  imports: [AreaBadgeComponent, StatusPillComponent, IconComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <button
      type="button"
      (click)="rowClick.emit(item)"
      class="flex w-full items-center gap-4 rounded-xl border border-transparent px-3 py-3 text-left transition hover:border-themed hover:bg-gray-50 dark:hover:bg-white/5"
    >
      <span class="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-brand-50 text-brand-500 dark:bg-brand-500/15">
        <app-icon name="gavel" [size]="18" />
      </span>
      <div class="min-w-0 flex-1">
        <div class="flex items-center gap-2">
          <p class="truncate text-sm font-semibold text-heading">{{ item.title }}</p>
        </div>
        <p class="truncate text-xs text-muted">{{ item.number }} · {{ clientName }}</p>
      </div>
      <div class="hidden shrink-0 items-center gap-2 sm:flex">
        <app-area-badge [area]="item.area" [icon]="false" />
        <app-status-pill [status]="item.status" />
      </div>
      <div class="hidden w-28 shrink-0 text-right md:block">
        <p class="text-sm font-semibold tabular-nums text-heading">{{ valueLabel }}</p>
        <p class="truncate text-xs text-muted">{{ responsibleLabel }}</p>
      </div>
    </button>
  `,
})
export class CaseRowComponent {
  private transloco = inject(TranslocoService);

  @Input({ required: true }) item!: Case;
  @Output() rowClick = new EventEmitter<Case>();

  get clientName() {
    return CLIENT_BY_ID[this.item.clientId]?.name ?? '—';
  }

  get valueLabel() {
    return this.item.value > 0 ? formatCurrency(this.item.value, this.transloco.getActiveLang()) : '—';
  }

  get responsibleLabel() {
    const lawyer = LAWYER_BY_ID[this.item.responsibleId];
    if (!lawyer) return '—';
    return this.transloco.translate('case.responsibleShort', { name: lawyer.name.replace(/^Dra?\.\s/, '') });
  }
}
