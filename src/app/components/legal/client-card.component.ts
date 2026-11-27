import { ChangeDetectionStrategy, Component, EventEmitter, Input, Output } from '@angular/core';
import { TranslocoModule } from '@jsverse/transloco';
import type { Client } from '@app/data/types';
import { AvatarComponent } from '@app/components/ui/avatar.component';
import { BadgeComponent } from '@app/components/ui/badge.component';
import { IconComponent } from '@app/components/ui/icon-base.component';

@Component({
  selector: 'app-client-card',
  standalone: true,
  imports: [TranslocoModule, AvatarComponent, BadgeComponent, IconComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <button
      type="button"
      (click)="cardClick.emit(client)"
      class="surface-card flex w-full items-center gap-4 rounded-2xl border p-4 text-left shadow-theme-sm transition hover:border-brand-300 hover:shadow-theme-md"
      *transloco="let t"
    >
      <app-avatar [name]="client.name" size="lg" />
      <div class="min-w-0 flex-1">
        <div class="flex items-center gap-2">
          <p class="truncate text-sm font-semibold text-heading">{{ client.name }}</p>
          <app-badge [color]="client.kind === 'pj' ? 'brand' : 'gray'" [icon]="client.kind === 'pj' ? 'building' : 'user'">
            {{ 'clientKind.' + client.kind | transloco }}
          </app-badge>
        </div>
        <p class="mt-0.5 truncate text-xs text-muted">{{ client.document }}</p>
        <p class="mt-1 flex items-center gap-1.5 text-xs text-muted">
          <app-icon name="map-pin" [size]="13" /> {{ client.city }}
        </p>
      </div>
      @if (caseCount != null) {
        <div class="shrink-0 text-right">
          <p class="text-lg font-bold tabular-nums text-heading">{{ caseCount }}</p>
          <p class="text-xs text-muted">{{ t('clients.cases') }}</p>
        </div>
      }
    </button>
  `,
})
export class ClientCardComponent {
  @Input({ required: true }) client!: Client;
  @Input() caseCount?: number;
  @Output() cardClick = new EventEmitter<Client>();
}
