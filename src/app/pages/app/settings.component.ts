import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { TranslocoModule, TranslocoService } from '@jsverse/transloco';
import { usePageTitle } from '@app/core/page-title';
import { AuthService } from '@app/core/services/auth.service';
import { UiService } from '@app/core/services/ui.service';
import type { Crumb } from '@app/components/ui/breadcrumb.component';
import { PageHeaderComponent } from '@app/components/app/page-header.component';
import { TabsComponent, type TabItem } from '@app/components/ui/tabs.component';

const NOTIF_KEYS = ['deadline', 'hearing', 'movement', 'weekly'] as const;
type NotifKey = (typeof NOTIF_KEYS)[number];

@Component({
  selector: 'app-settings-page',
  standalone: true,
  imports: [FormsModule, TranslocoModule, PageHeaderComponent, TabsComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <ng-container *transloco="let t">
      <app-page-header [title]="t('settings.title')" [subtitle]="t('settings.subtitle')" [crumbs]="crumbs()" />

      <div class="surface-card rounded-2xl border p-5 shadow-theme-sm">
        <app-tabs [tabs]="tabs()" [value]="tab()" (onChange)="tab.set($event)">
          @switch (tab()) {
            @case (0) {
              <form (ngSubmit)="save()" class="max-w-xl space-y-4">
                <div class="space-y-1.5">
                  <label class="block text-sm font-medium text-heading">{{ t('settings.name') }}</label>
                  <input [(ngModel)]="name" name="name" class="focus-ring w-full rounded-lg border border-themed bg-transparent px-3.5 py-2.5 text-sm text-body" />
                </div>
                <div class="space-y-1.5">
                  <label class="block text-sm font-medium text-heading">{{ t('settings.email') }}</label>
                  <input [(ngModel)]="email" name="email" type="email" class="focus-ring w-full rounded-lg border border-themed bg-transparent px-3.5 py-2.5 text-sm text-body" />
                </div>
                <div class="space-y-1.5">
                  <label class="block text-sm font-medium text-heading">{{ t('settings.oab') }}</label>
                  <input [(ngModel)]="oab" name="oab" class="focus-ring w-full rounded-lg border border-themed bg-transparent px-3.5 py-2.5 text-sm text-body" />
                </div>
                <button type="submit" class="focus-ring rounded-lg bg-brand-500 px-4 py-2.5 text-sm font-medium text-white transition hover:bg-brand-600">
                  {{ t('common.save') }}
                </button>
              </form>
            }
            @case (1) {
              <form (ngSubmit)="save()" class="max-w-xl space-y-4">
                <div class="space-y-1.5">
                  <label class="block text-sm font-medium text-heading">{{ t('settings.firmName') }}</label>
                  <input [(ngModel)]="firm" name="firm" class="focus-ring w-full rounded-lg border border-themed bg-transparent px-3.5 py-2.5 text-sm text-body" />
                </div>
                <button type="submit" class="focus-ring rounded-lg bg-brand-500 px-4 py-2.5 text-sm font-medium text-white transition hover:bg-brand-600">
                  {{ t('common.save') }}
                </button>
              </form>
            }
            @case (2) {
              <div class="max-w-xl space-y-3">
                @for (k of notifKeys; track k) {
                  <label class="flex cursor-pointer items-center justify-between gap-4 rounded-xl border border-themed p-4">
                    <div>
                      <p class="text-sm font-medium text-heading">{{ t('settings.notif.' + k + '.title') }}</p>
                      <p class="text-xs text-muted">{{ t('settings.notif.' + k + '.desc') }}</p>
                    </div>
                    <button
                      type="button"
                      (click)="toggleNotif(k)"
                      [attr.aria-pressed]="notifs()[k]"
                      [class]="'relative h-6 w-11 shrink-0 rounded-full transition ' + (notifs()[k] ? 'bg-brand-500' : 'bg-gray-300 dark:bg-gray-600')"
                    >
                      <span [class]="'absolute top-0.5 h-5 w-5 rounded-full bg-white transition ' + (notifs()[k] ? 'left-[22px]' : 'left-0.5')"></span>
                    </button>
                  </label>
                }
              </div>
            }
          }
        </app-tabs>
      </div>
    </ng-container>
  `,
})
export class SettingsPageComponent {
  private auth = inject(AuthService);
  private ui = inject(UiService);
  private transloco = inject(TranslocoService);

  readonly tab = signal(0);
  protected readonly notifKeys = NOTIF_KEYS;

  protected name = this.auth.user()?.name ?? '';
  protected email = this.auth.user()?.email ?? '';
  protected oab = this.auth.user()?.oab ?? '';
  protected firm = this.auth.user()?.firm ?? '';

  readonly notifs = signal<Record<NotifKey, boolean>>({ deadline: true, hearing: true, movement: true, weekly: false });

  readonly tabs = computed<TabItem[]>(() => {
    const t = (k: string) => this.transloco.translate(k);
    return [
      { label: t('settings.tabs.profile'), icon: 'user' },
      { label: t('settings.tabs.firm'), icon: 'building' },
      { label: t('settings.tabs.notifications'), icon: 'bell' },
    ];
  });

  readonly crumbs = computed<Crumb[]>(() => [
    { label: this.transloco.translate('appNav.dashboard'), href: '/app', icon: 'dashboard' },
    { label: this.transloco.translate('appNav.settings') },
  ]);

  toggleNotif(k: NotifKey) {
    this.notifs.update((n) => ({ ...n, [k]: !n[k] }));
  }

  save() {
    this.auth.updateProfile({ name: this.name, email: this.email, oab: this.oab, firm: this.firm });
    this.ui.notifySuccess(this.transloco.translate('settings.saved'));
  }

  constructor() {
    usePageTitle('appNav.settings');
  }
}
