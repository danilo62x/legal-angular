import { ChangeDetectionStrategy, Component } from '@angular/core';
import { TranslocoModule } from '@jsverse/transloco';
import { usePageTitle } from '@app/core/page-title';
import { IconComponent } from '@app/components/ui/icon-base.component';

const STATS = ['cases', 'clients', 'lawyers', 'years'] as const;
const VALUES = ['ethics', 'dedication', 'excellence'] as const;
const VALUE_ICONS = ['shield-check', 'heart', 'star'];

@Component({
  selector: 'app-about-page',
  standalone: true,
  imports: [TranslocoModule, IconComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="mx-auto max-w-5xl px-4 py-16 sm:px-6 lg:px-8" *transloco="let t">
      <div class="mx-auto max-w-2xl text-center">
        <h1 class="text-title-md font-bold text-heading">{{ t('about.title') }}</h1>
        <p class="mt-4 text-muted">{{ t('about.subtitle') }}</p>
      </div>

      <div class="mt-10 space-y-5 text-base text-body">
        <p>{{ t('about.body1') }}</p>
        <p>{{ t('about.body2') }}</p>
      </div>

      <div class="mt-12 grid grid-cols-2 gap-4 sm:grid-cols-4">
        @for (k of stats; track k) {
          <div class="surface-card rounded-2xl border p-6 text-center shadow-theme-sm">
            <p class="text-title-sm font-bold text-brand-500">{{ t('about.stats.' + k + '.value') }}</p>
            <p class="mt-1 text-sm text-muted">{{ t('about.stats.' + k + '.label') }}</p>
          </div>
        }
      </div>

      <div class="mt-12 grid gap-6 sm:grid-cols-3">
        @for (v of values; track v; let i = $index) {
          <div class="surface-card rounded-2xl border p-6 shadow-theme-sm">
            <span class="flex h-12 w-12 items-center justify-center rounded-2xl bg-brand-50 text-brand-500 dark:bg-brand-500/15">
              <app-icon [name]="valueIcons[i]" [size]="22" />
            </span>
            <h3 class="mt-4 text-base font-semibold text-heading">{{ t('about.values.' + v + '.title') }}</h3>
            <p class="mt-2 text-sm text-muted">{{ t('about.values.' + v + '.desc') }}</p>
          </div>
        }
      </div>
    </div>
  `,
})
export class AboutPageComponent {
  protected readonly stats = STATS;
  protected readonly values = VALUES;
  protected readonly valueIcons = VALUE_ICONS;
  constructor() {
    usePageTitle('nav.about');
  }
}
