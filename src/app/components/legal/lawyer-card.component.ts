import { ChangeDetectionStrategy, Component, Input } from '@angular/core';
import { TranslocoModule } from '@jsverse/transloco';
import type { Lawyer } from '@app/data/types';
import { AvatarComponent } from '@app/components/ui/avatar.component';
import { BadgeComponent } from '@app/components/ui/badge.component';
import { IconComponent } from '@app/components/ui/icon-base.component';

@Component({
  selector: 'app-lawyer-card',
  standalone: true,
  imports: [TranslocoModule, AvatarComponent, BadgeComponent, IconComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="surface-card flex flex-col items-center rounded-2xl border p-6 text-center shadow-theme-sm" *transloco="let t">
      <app-avatar [name]="lawyer.name" size="xl" />
      <h3 class="mt-4 text-base font-semibold text-heading">{{ lawyer.name }}</h3>
      <p class="text-xs text-muted">{{ lawyer.oab }}</p>
      <div class="mt-3 flex items-center gap-2">
        <app-badge color="brand">{{ 'area.' + lawyer.specialty | transloco }}</app-badge>
        @if (lawyer.partner) { <app-badge color="warning" icon="star">{{ t('team.partner') }}</app-badge> }
      </div>
      <p class="mt-3 text-sm text-muted">{{ lawyer.bio }}</p>
      <div class="mt-4 flex items-center gap-3 text-muted">
        <a [href]="'mailto:' + lawyer.email" aria-label="email" class="transition hover:text-brand-500">
          <app-icon name="mail" [size]="16" />
        </a>
        <a [href]="'tel:' + lawyer.phone" aria-label="phone" class="transition hover:text-brand-500">
          <app-icon name="phone" [size]="16" />
        </a>
      </div>
    </div>
  `,
})
export class LawyerCardComponent {
  @Input({ required: true }) lawyer!: Lawyer;
}
