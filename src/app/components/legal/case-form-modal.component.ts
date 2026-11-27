import { ChangeDetectionStrategy, Component, EventEmitter, Input, Output, inject } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { TranslocoModule, TranslocoService } from '@jsverse/transloco';
import { LegalService } from '@app/core/services/legal.service';
import { UiService } from '@app/core/services/ui.service';
import type { CaseArea, CasePhase } from '@app/data/types';
import { ModalComponent } from '@app/components/ui/modal.component';
import { FormFieldComponent } from '@app/components/ui/form-field.component';

const AREAS: CaseArea[] = ['civel', 'trabalhista', 'criminal', 'tributario', 'familia'];
const PHASES: CasePhase[] = ['conhecimento', 'instrucao', 'recursal', 'execucao', 'sentenca'];

@Component({
  selector: 'app-case-form-modal',
  standalone: true,
  imports: [ReactiveFormsModule, TranslocoModule, ModalComponent, FormFieldComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <app-modal
      *transloco="let t"
      [open]="open"
      (closed)="onClose()"
      [title]="t('caseForm.title')"
      [subtitle]="t('caseForm.subtitle')"
      size="lg"
    >
      <form [formGroup]="form" (ngSubmit)="submit()" class="space-y-4">
        <app-form-field
          [control]="$any(form.get('title'))"
          name="title"
          [label]="t('caseForm.matterTitle')"
          [placeholder]="t('caseForm.matterPh')"
          [errorText]="errorOf('title')"
        />
        <div class="grid gap-4 sm:grid-cols-2">
          <app-form-field [control]="$any(form.get('area'))" name="area" [label]="t('caseForm.area')" control-type="select">
            @for (a of areas; track a) { <option [value]="a">{{ 'area.' + a | transloco }}</option> }
          </app-form-field>
          <app-form-field [control]="$any(form.get('phase'))" name="phase" [label]="t('caseForm.phase')" control-type="select">
            @for (p of phases; track p) { <option [value]="p">{{ 'phase.' + p | transloco }}</option> }
          </app-form-field>
          <app-form-field [control]="$any(form.get('clientId'))" name="clientId" [label]="t('caseForm.client')" control-type="select">
            @for (c of legal.clients(); track c.id) { <option [value]="c.id">{{ c.name }}</option> }
          </app-form-field>
          <app-form-field
            [control]="$any(form.get('opposing'))"
            name="opposing"
            [label]="t('caseForm.opposing')"
            [placeholder]="t('caseForm.opposingPh')"
            [errorText]="errorOf('opposing')"
          />
          <app-form-field
            [control]="$any(form.get('court'))"
            name="court"
            [label]="t('caseForm.court')"
            [placeholder]="t('caseForm.courtPh')"
            [errorText]="errorOf('court')"
          />
          <app-form-field
            [control]="$any(form.get('value'))"
            name="value"
            type="number"
            [label]="t('caseForm.value')"
            placeholder="0,00"
            [errorText]="errorOf('value')"
          />
          <app-form-field [control]="$any(form.get('responsibleId'))" name="responsibleId" [label]="t('caseForm.responsible')" control-type="select">
            @for (l of legal.lawyers(); track l.id) { <option [value]="l.id">{{ l.name }}</option> }
          </app-form-field>
        </div>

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
            {{ t('caseForm.submit') }}
          </button>
        </div>
      </form>
    </app-modal>
  `,
})
export class CaseFormModalComponent {
  protected legal = inject(LegalService);
  private ui = inject(UiService);
  private transloco = inject(TranslocoService);
  private fb = inject(FormBuilder);

  @Input() open = false;
  @Output() closed = new EventEmitter<void>();

  protected readonly areas = AREAS;
  protected readonly phases = PHASES;

  form = this.fb.group({
    title: ['', [Validators.required, Validators.minLength(4)]],
    area: ['civel' as CaseArea, Validators.required],
    clientId: [this.legal.clients()[0]?.id ?? '', Validators.required],
    opposing: ['', Validators.required],
    court: ['', Validators.required],
    value: [0, [Validators.required, Validators.min(0)]],
    responsibleId: [this.legal.lawyers()[0]?.id ?? '', Validators.required],
    phase: ['conhecimento' as CasePhase, Validators.required],
  });

  errorOf(name: string): string {
    const c = this.form.get(name);
    if (!c || !c.errors || !(c.touched || c.dirty)) return '';
    if (c.errors['required']) return this.transloco.translate('form.required');
    if (c.errors['minlength']) return this.transloco.translate('form.min', { n: c.errors['minlength'].requiredLength });
    if (c.errors['min']) return this.transloco.translate('form.positive');
    return '';
  }

  submit() {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    const v = this.form.getRawValue();
    this.legal.addCase({
      title: v.title!,
      area: v.area!,
      clientId: v.clientId!,
      opposing: v.opposing!,
      court: v.court!,
      value: Number(v.value),
      responsibleId: v.responsibleId!,
      phase: v.phase!,
    });
    this.ui.notifySuccess(this.transloco.translate('caseForm.created'));
    this.onClose();
  }

  onClose() {
    this.form.reset({
      title: '',
      area: 'civel',
      clientId: this.legal.clients()[0]?.id ?? '',
      opposing: '',
      court: '',
      value: 0,
      responsibleId: this.legal.lawyers()[0]?.id ?? '',
      phase: 'conhecimento',
    });
    this.closed.emit();
  }
}
