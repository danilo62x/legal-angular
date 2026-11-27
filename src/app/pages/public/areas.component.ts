import { ChangeDetectionStrategy, Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { TranslocoModule } from '@jsverse/transloco';
import { usePageTitle } from '@app/core/page-title';
import type { CaseArea } from '@app/data/types';
import { IconComponent } from '@app/components/ui/icon-base.component';

const AREAS: { area: CaseArea; icon: string }[] = [
  { area: 'civel', icon: 'scale' },
  { area: 'trabalhista', icon: 'briefcase' },
  { area: 'criminal', icon: 'shield' },
  { area: 'tributario', icon: 'percent' },
  { area: 'familia', icon: 'users' },
];

@Component({
  selector: 'app-areas-page',
  standalone: true,
  imports: [RouterLink, TranslocoModule, IconComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8" *transloco="let t">
      <div class="mx-auto max-w-2xl text-center">
        <h1 class="text-title-md font-bold text-heading">{{ t('areasPage.title') }}</h1>
        <p class="mt-4 text-muted">{{ t('areasPage.subtitle') }}</p>
      </div>

      <div class="mt-12 grid gap-6 lg:grid-cols-2">
        @for (a of areas; track a.area) {
          <div class="surface-card flex gap-5 rounded-2xl border p-6 shadow-theme-sm">
            <span class="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-brand-50 text-brand-500 dark:bg-brand-500/15">
              <app-icon [name]="a.icon" [size]="26" />
            </span>
            <div>
              <h2 class="text-lg font-semibold text-heading">{{ 'area.' + a.area | transloco }}</h2>
              <p class="mt-2 text-sm text-muted">{{ 'areaDesc.' + a.area | transloco }}</p>
              <p class="mt-3 text-sm text-body">{{ 'areaLong.' + a.area | transloco }}</p>
            </div>
          </div>
        }
      </div>

      <div class="mt-12 text-center">
        <a routerLink="/contato" class="inline-flex h-12 items-center gap-2 rounded-lg bg-brand-500 px-6 text-sm font-medium text-white transition hover:bg-brand-600">
          <app-icon name="calendar" [size]="18" /> {{ t('home.hero.ctaPrimary') }}
        </a>
      </div>
    </div>
  `,
})
export class AreasPageComponent {
  protected readonly areas = AREAS;
  constructor() {
    usePageTitle('nav.areas');
  }
}
