import { ChangeDetectionStrategy, Component, EventEmitter, Input, Output, inject } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { TranslocoModule, TranslocoService } from '@jsverse/transloco';
import { LegalService } from '@app/core/services/legal.service';
import { UiService } from '@app/core/services/ui.service';
import type { ClientKind } from '@app/data/types';
import { ModalComponent } from '@app/components/ui/modal.component';
import { FormFieldComponent } from '@app/components/ui/form-field.component';

@Component({
  selector: 'app-client-form-modal',
  standalone: true,
  imports: [ReactiveFormsModule, TranslocoModule, ModalComponent, FormFieldComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <app-modal
      *transloco="let t"
      [open]="open"
      (closed)="onClose()"
      [title]="t('clientForm.title')"
      [subtitle]="t('clientForm.subtitle')"
      size="md"
    >
      <form [formGroup]="form" (ngSubmit)="submit()" class="space-y-4">
        <app-form-field
          [control]="$any(form.get('name'))"
          name="name"
          [label]="t('clientForm.name')"
          [placeholder]="t('clientForm.namePh')"
          [errorText]="errorOf('name')"
        />
        <div class="grid gap-4 sm:grid-cols-2">
          <app-form-field [control]="$any(form.get('kind'))" name="kind" [label]="t('clientForm.kind')" control-type="select">
            <option value="pf">{{ t('clientKind.pf') }}</option>
            <option value="pj">{{ t('clientKind.pj') }}</option>
          </app-form-field>
          <app-form-field
            [control]="$any(form.get('document'))"
            name="document"
            [label]="t('clientForm.document')"
            placeholder="000.000.000-00"
            [errorText]="errorOf('document')"
          />
          <app-form-field
            [control]="$any(form.get('email'))"
            name="email"
            type="email"
            [label]="t('clientForm.email')"
            placeholder="cliente@email.com"
            [errorText]="errorOf('email')"
          />
          <app-form-field
            [control]="$any(form.get('phone'))"
            name="phone"
            [label]="t('clientForm.phone')"
            placeholder="+55 (11) 90000-0000"
            [errorText]="errorOf('phone')"
          />
        </div>
        <app-form-field
          [control]="$any(form.get('city'))"
          name="city"
          [label]="t('clientForm.city')"
          placeholder="São Paulo / SP"
          [errorText]="errorOf('city')"
        />

        <div class="flex items-center justify-end gap-2 pt-2">
          <button
            type="button"
            (click)="onClose()"
            class="focus-ring rounded-lg border border-themed px-4 py-2.5 text-sm font-medium text-body transition hover:bg-gray-50 dark:hover:bg-gray-800"
          >
            {{ t('common.cancel') }}
          </button>
          <button
            type="submit"
            class="focus-ring rounded-lg bg-brand-500 px-4 py-2.5 text-sm font-medium text-white transition hover:bg-brand-600"
          >
            {{ t('clientForm.submit') }}
          </button>
        </div>
      </form>
    </app-modal>
  `,
})
export class ClientFormModalComponent {
  private legal = inject(LegalService);
  private ui = inject(UiService);
  private transloco = inject(TranslocoService);
  private fb = inject(FormBuilder);

  @Input() open = false;
  @Output() closed = new EventEmitter<void>();

  form = this.fb.group({
    name: ['', [Validators.required, Validators.minLength(3)]],
    kind: ['pf' as ClientKind, Validators.required],
    document: ['', Validators.required],
    email: ['', [Validators.required, Validators.email]],
    phone: ['', Validators.required],
    city: ['', Validators.required],
  });

  errorOf(name: string): string {
    const c = this.form.get(name);
    if (!c || !c.errors || !(c.touched || c.dirty)) return '';
    if (c.errors['required']) return this.transloco.translate('form.required');
    if (c.errors['minlength']) return this.transloco.translate('form.min', { n: c.errors['minlength'].requiredLength });
    if (c.errors['email']) return this.transloco.translate('form.email');
    return '';
  }

  submit() {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    const v = this.form.getRawValue();
    this.legal.addClient({
      name: v.name!,
      kind: v.kind!,
      document: v.document!,
      email: v.email!,
      phone: v.phone!,
      city: v.city!,
    });
    this.ui.notifySuccess(this.transloco.translate('clientForm.created'));
    this.onClose();
  }

  onClose() {
    this.form.reset({ name: '', kind: 'pf', document: '', email: '', phone: '', city: '' });
    this.closed.emit();
  }
}
