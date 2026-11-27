import { ChangeDetectionStrategy, Component, Input } from '@angular/core';
import { TranslocoModule } from '@jsverse/transloco';
import type { CaseStatus } from '@app/data/types';
import { BadgeComponent } from '@app/components/ui/badge.component';

type Color = 'brand' | 'success' | 'warning' | 'error' | 'gray';

const STATUS_COLOR: Record<CaseStatus, Color> = {
  ativo: 'success',
  suspenso: 'warning',
  arquivado: 'gray',
  encerrado: 'brand',
};

@Component({
  selector: 'app-status-pill',
  standalone: true,
  imports: [TranslocoModule, BadgeComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `<app-badge [color]="color" [dot]="true">{{ 'caseStatus.' + status | transloco }}</app-badge>`,
})
export class StatusPillComponent {
  @Input({ required: true }) status!: CaseStatus;

  get color() {
    return STATUS_COLOR[this.status];
  }
}
