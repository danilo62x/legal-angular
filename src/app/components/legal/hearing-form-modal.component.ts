import { ChangeDetectionStrategy, Component, EventEmitter, Input, Output, inject } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { TranslocoModule, TranslocoService } from '@jsverse/transloco';
import { LegalService } from '@app/core/services/legal.service';
import { UiService } from '@app/core/services/ui.service';
import type { HearingType } from '@app/data/types';
import { ModalComponent } from '@app/components/ui/modal.component';
import { FormFieldComponent } from '@app/components/ui/form-field.component';

const TYPES: HearingType[] = ['conciliacao', 'instrucao', 'julgamento', 'una'];

@Component({
  selector: 'app-hearing-form-modal',
  standalone: true,
  imports: [ReactiveFormsModule, TranslocoModule, ModalComponent, FormFieldComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <app-modal
      *transloco="let t"
      [open]="open"
      (closed)="onClose()"
      [title]="t('hearingForm.title')"
      [subtitle]="t('hearingForm.subtitle')"
      size="md"
    >
      <form [formGroup]="form" (ngSubmit)="submit()" class="space-y-4">
        <app-form-field [control]="$any(form.get('caseId'))" name="caseId" [label]="t('hearingForm.case')" control-type="select">
          @for (c of legal.cases(); track c.id) { <option [value]="c.id">{{ c.title }}</option> }
        </app-form-field>
        <div class="grid gap-4 sm:grid-cols-2">
          <app-form-field
            [control]="$any(form.get('datetime'))"
            name="datetime"
            type="datetime-local"
            [label]="t('hearingForm.datetime')"
            [errorText]="errorOf('datetime')"
          />
          <app-form-field [control]="$any(form.get('type'))" name="type" [label]="t('hearingForm.type')" control-type="select">
            @for (ty of types; track ty) { <option [value]="ty">{{ 'hearingType.' + ty | transloco }}</option> }
          </app-form-field>
        </div>
        <app-form-field
          [control]="$any(form.get('location'))"
          name="location"
          [label]="t('hearingForm.location')"
          [placeholder]="t('hearingForm.locationPh')"
          [errorText]="errorOf('location')"
        />
        <label class="flex cursor-pointer items-center gap-2 text-sm text-body">
          <input type="checkbox" formControlName="online" class="h-4 w-4 rounded border-themed accent-brand-500" />
          {{ t('hearingForm.online') }}
        </label>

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
            {{ t('hearingForm.submit') }}
          </button>
        </div>
      </form>
    </app-modal>
  `,
})
export class HearingFormModalComponent {
  protected legal = inject(LegalService);
  private ui = inject(UiService);
  private transloco = inject(TranslocoService);
  private fb = inject(FormBuilder);

  @Input() open = false;
  @Output() closed = new EventEmitter<void>();

  protected readonly types = TYPES;

  form = this.fb.group({
    caseId: [this.legal.cases()[0]?.id ?? '', Validators.required],
    datetime: ['', Validators.required],
    type: ['conciliacao' as HearingType, Validators.required],
    location: ['', Validators.required],
    online: [false],
  });

  errorOf(name: string): string {
    const c = this.form.get(name);
    if (!c || !c.errors || !(c.touched || c.dirty)) return '';
    if (c.errors['required']) return this.transloco.translate('form.required');
    return '';
  }

  submit() {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    const v = this.form.getRawValue();
    this.legal.addHearing({
      caseId: v.caseId!,
      datetime: v.datetime!,
      type: v.type!,
      location: v.location!,
      online: !!v.online,
    });
    this.ui.notifySuccess(this.transloco.translate('hearingForm.created'));
    this.onClose();
  }

  onClose() {
    this.form.reset({
      caseId: this.legal.cases()[0]?.id ?? '',
      datetime: '',
      type: 'conciliacao',
      location: '',
      online: false,
    });
    this.closed.emit();
  }
}
