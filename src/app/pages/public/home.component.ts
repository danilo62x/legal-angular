import { ChangeDetectionStrategy, Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { TranslocoModule } from '@jsverse/transloco';
import { setLiteralTitle } from '@app/core/page-title';
import { LAWYERS } from '@app/data/mock';
import type { CaseArea } from '@app/data/types';
import { IconComponent } from '@app/components/ui/icon-base.component';
import { LawyerCardComponent } from '@app/components/legal/lawyer-card.component';

const AREAS: { area: CaseArea; icon: string }[] = [
  { area: 'civel', icon: 'scale' },
  { area: 'trabalhista', icon: 'briefcase' },
  { area: 'criminal', icon: 'shield' },
  { area: 'tributario', icon: 'percent' },
  { area: 'familia', icon: 'users' },
];

const DIFFERENTIALS = ['experience', 'response', 'transparency', 'results'] as const;
const DIFF_ICONS = ['shield-check', 'clock', 'eye', 'star'];

@Component({
  selector: 'app-home-page',
  standalone: true,
  imports: [RouterLink, TranslocoModule, IconComponent, LawyerCardComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <ng-container *transloco="let t">
      <!-- Hero -->
      <section class="relative overflow-hidden">
        <div class="absolute inset-0 -z-10 bg-gradient-to-br from-brand-50 via-white to-white dark:from-gray-900 dark:via-gray-dark dark:to-gray-900"></div>
        <div class="mx-auto grid max-w-7xl items-center gap-12 px-4 py-20 sm:px-6 lg:grid-cols-2 lg:px-8 lg:py-28">
          <div>
            <span class="inline-flex items-center gap-2 rounded-full bg-brand-50 px-3 py-1 text-xs font-medium text-brand-600 dark:bg-brand-500/15 dark:text-brand-400">
              <app-icon name="landmark" [size]="14" /> {{ t('home.hero.badge') }}
            </span>
            <h1 class="mt-5 text-title-md font-bold text-heading sm:text-title-lg">{{ t('home.hero.title') }}</h1>
            <p class="mt-5 max-w-lg text-lg text-muted">{{ t('home.hero.subtitle') }}</p>
            <div class="mt-8 flex flex-wrap gap-3">
              <a routerLink="/contato" class="inline-flex h-12 items-center gap-2 rounded-lg bg-brand-500 px-6 text-sm font-medium text-white transition hover:bg-brand-600">
                <app-icon name="calendar" [size]="18" /> {{ t('home.hero.ctaPrimary') }}
              </a>
              <a routerLink="/areas" class="inline-flex h-12 items-center gap-2 rounded-lg border border-themed px-6 text-sm font-medium text-body transition hover:bg-gray-50 dark:hover:bg-gray-800">
                {{ t('home.hero.ctaSecondary') }}
              </a>
            </div>
          </div>
          <div class="relative">
            <div class="surface-card rounded-3xl border p-6 shadow-theme-xl">
              <div class="flex items-center gap-3 border-b border-themed pb-4">
                <span class="flex h-12 w-12 items-center justify-center rounded-2xl bg-brand-500 text-white">
                  <app-icon name="scale" [size]="24" />
                </span>
                <div>
                  <p class="text-sm font-semibold text-heading">{{ t('brand') }}</p>
                  <p class="text-xs text-muted">{{ t('home.hero.cardLabel') }}</p>
                </div>
              </div>
              <div class="mt-4 grid grid-cols-3 gap-3 text-center">
                @for (k of heroStats; track k) {
                  <div class="rounded-xl bg-gray-50 p-3 dark:bg-white/5">
                    <p class="text-xl font-bold text-heading">{{ t('home.heroStats.' + k + '.value') }}</p>
                    <p class="text-[11px] text-muted">{{ t('home.heroStats.' + k + '.label') }}</p>
                  </div>
                }
              </div>
            </div>
          </div>
        </div>
      </section>

      <!-- Practice areas -->
      <section class="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div class="mx-auto max-w-2xl text-center">
          <h2 class="text-title-sm font-bold text-heading">{{ t('home.areas.title') }}</h2>
          <p class="mt-3 text-muted">{{ t('home.areas.subtitle') }}</p>
        </div>
        <div class="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          @for (a of areas; track a.area) {
            <div class="surface-card rounded-2xl border p-6 shadow-theme-sm">
              <span class="flex h-12 w-12 items-center justify-center rounded-xl bg-brand-50 text-brand-500 dark:bg-brand-500/15">
                <app-icon [name]="a.icon" [size]="22" />
              </span>
              <h3 class="mt-4 text-base font-semibold text-heading">{{ 'area.' + a.area | transloco }}</h3>
              <p class="mt-2 text-sm text-muted">{{ 'areaDesc.' + a.area | transloco }}</p>
            </div>
          }
          <a routerLink="/areas" class="flex items-center justify-center rounded-2xl border border-dashed border-themed p-6 text-sm font-medium text-brand-600 transition hover:bg-brand-50/50 dark:hover:bg-brand-500/10">
            {{ t('home.areas.viewAll') }} <app-icon name="arrow-right" [size]="16" class="ml-2" />
          </a>
        </div>
      </section>

      <!-- Differentials -->
      <section class="surface-card border-y border-themed">
        <div class="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
          <div class="mx-auto max-w-2xl text-center">
            <h2 class="text-title-sm font-bold text-heading">{{ t('home.differentials.title') }}</h2>
          </div>
          <div class="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            @for (d of differentials; track d; let i = $index) {
              <div class="text-center">
                <span class="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-brand-50 text-brand-500 dark:bg-brand-500/15">
                  <app-icon [name]="diffIcons[i]" [size]="22" />
                </span>
                <h3 class="mt-4 text-base font-semibold text-heading">{{ t('home.differentials.' + d + '.title') }}</h3>
                <p class="mt-2 text-sm text-muted">{{ t('home.differentials.' + d + '.desc') }}</p>
              </div>
            }
          </div>
        </div>
      </section>

      <!-- Partners / team -->
      <section class="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div class="mx-auto max-w-2xl text-center">
          <h2 class="text-title-sm font-bold text-heading">{{ t('home.team.title') }}</h2>
          <p class="mt-3 text-muted">{{ t('home.team.subtitle') }}</p>
        </div>
        <div class="mt-10 grid gap-6 sm:grid-cols-2">
          @for (l of partners; track l.id) {
            <app-lawyer-card [lawyer]="l" />
          }
        </div>
        <div class="mt-8 text-center">
          <a routerLink="/equipe" class="inline-flex items-center gap-2 text-sm font-medium text-brand-600 hover:text-brand-700">
            {{ t('home.team.viewAll') }} <app-icon name="arrow-right" [size]="16" />
          </a>
        </div>
      </section>

      <!-- Testimonials -->
      <section class="surface-card border-y border-themed">
        <div class="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
          <h2 class="text-center text-title-sm font-bold text-heading">{{ t('home.testimonials.title') }}</h2>
          <div class="mt-10 grid gap-6 lg:grid-cols-3">
            @for (k of testimonials; track k) {
              <figure class="rounded-2xl border border-themed p-6">
                <div class="flex gap-0.5 text-warning-400">
                  @for (s of [1, 2, 3, 4, 5]; track s) {
                    <app-icon name="star" [size]="16" class="fill-current" />
                  }
                </div>
                <blockquote class="mt-4 text-sm text-body">"{{ t('home.testimonials.' + k + '.quote') }}"</blockquote>
                <figcaption class="mt-4 text-xs font-medium text-muted">{{ t('home.testimonials.' + k + '.author') }}</figcaption>
              </figure>
            }
          </div>
        </div>
      </section>

      <!-- CTA -->
      <section class="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
        <div class="overflow-hidden rounded-3xl bg-brand-500 px-8 py-14 text-center shadow-theme-xl">
          <h2 class="text-title-sm font-bold text-white">{{ t('home.cta.title') }}</h2>
          <p class="mx-auto mt-3 max-w-xl text-brand-50">{{ t('home.cta.subtitle') }}</p>
          <a routerLink="/contato" class="mt-8 inline-flex h-12 items-center gap-2 rounded-lg bg-white px-8 text-sm font-semibold text-brand-600 transition hover:bg-brand-50">
            <app-icon name="calendar" [size]="18" /> {{ t('home.cta.button') }}
          </a>
        </div>
      </section>
    </ng-container>
  `,
})
export class HomePageComponent {
  protected readonly areas = AREAS;
  protected readonly differentials = DIFFERENTIALS;
  protected readonly diffIcons = DIFF_ICONS;
  protected readonly heroStats = ['cases', 'years', 'success'];
  protected readonly testimonials = ['t1', 't2', 't3'];
  protected readonly partners = LAWYERS.filter((l) => l.partner);

  constructor() {
    setLiteralTitle('');
  }
}
