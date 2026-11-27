import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { TranslocoModule, TranslocoService } from '@jsverse/transloco';
import { usePageTitle } from '@app/core/page-title';
import { UiService } from '@app/core/services/ui.service';
import { IconComponent } from '@app/components/ui/icon-base.component';

const CHANNELS = [
  { key: 'email', icon: 'mail' },
  { key: 'phone', icon: 'phone' },
  { key: 'address', icon: 'map-pin' },
] as const;

@Component({
  selector: 'app-contact-page',
  standalone: true,
  imports: [TranslocoModule, IconComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="mx-auto max-w-6xl px-4 py-16 sm:px-6 lg:px-8" *transloco="let t">
      <div class="mx-auto max-w-2xl text-center">
        <h1 class="text-title-md font-bold text-heading">{{ t('contact.title') }}</h1>
        <p class="mt-4 text-muted">{{ t('contact.subtitle') }}</p>
      </div>

      <div class="mt-12 grid gap-8 lg:grid-cols-2">
        <div class="space-y-4">
          @for (c of channels; track c.key) {
            <div class="surface-card flex items-center gap-4 rounded-2xl border p-5 shadow-theme-sm">
              <span class="flex h-12 w-12 items-center justify-center rounded-xl bg-brand-50 text-brand-500 dark:bg-brand-500/15">
                <app-icon [name]="c.icon" [size]="22" />
              </span>
              <div>
                <p class="text-sm font-medium text-heading">{{ t('contact.channels.' + c.key + '.label') }}</p>
                <p class="text-sm text-muted">{{ t('contact.channels.' + c.key + '.value') }}</p>
              </div>
            </div>
          }
        </div>

        <div class="surface-card rounded-2xl border p-6 shadow-theme-sm">
          @if (sent()) {
            <div class="flex flex-col items-center py-10 text-center">
              <span class="flex h-14 w-14 items-center justify-center rounded-2xl bg-success-50 text-success-600 dark:bg-success-500/15">
                <app-icon name="check-circle" [size]="28" />
              </span>
              <h3 class="mt-5 text-lg font-semibold text-heading">{{ t('contact.thanksTitle') }}</h3>
              <p class="mt-2 text-sm text-muted">{{ t('contact.thanksBody') }}</p>
            </div>
          } @else {
            <form (ngSubmit)="handleSubmit()" class="space-y-4">
              <div class="grid gap-4 sm:grid-cols-2">
                <input required [placeholder]="t('contact.form.name')" [class]="inputClass" />
                <input required type="email" [placeholder]="t('contact.form.email')" [class]="inputClass" />
              </div>
              <input [placeholder]="t('contact.form.subject')" [class]="inputClass" />
              <textarea required rows="5" [placeholder]="t('contact.form.message')" [class]="inputClass"></textarea>
              <button type="submit" class="focus-ring inline-flex h-11 items-center gap-2 rounded-lg bg-brand-500 px-6 text-sm font-medium text-white transition hover:bg-brand-600">
                <app-icon name="send" [size]="16" /> {{ t('contact.form.submit') }}
              </button>
            </form>
          }
        </div>
      </div>
    </div>
  `,
})
export class ContactPageComponent {
  private ui = inject(UiService);
  private transloco = inject(TranslocoService);

  protected readonly channels = CHANNELS;
  protected readonly inputClass = 'focus-ring w-full rounded-lg border border-themed bg-transparent px-3.5 py-2.5 text-sm text-body';
  readonly sent = signal(false);

  constructor() {
    usePageTitle('nav.contact');
  }

  handleSubmit() {
    this.sent.set(true);
    this.ui.notifySuccess(this.transloco.translate('contact.sent'));
  }
}
