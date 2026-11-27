import { ChangeDetectionStrategy, Component, Input } from '@angular/core';
import { IconComponent } from '@app/components/ui/icon-base.component';

type Accent = 'brand' | 'success' | 'warning' | 'error' | 'info';

const BG: Record<Accent, string> = {
  brand: 'bg-brand-50 dark:bg-brand-500/15',
  success: 'bg-success-50 dark:bg-success-500/15',
  warning: 'bg-warning-50 dark:bg-warning-500/15',
  error: 'bg-error-50 dark:bg-error-500/15',
  info: 'bg-blue-light-50 dark:bg-blue-light-500/15',
};

const FG: Record<Accent, string> = {
  brand: 'text-brand-500',
  success: 'text-success-600',
  warning: 'text-warning-600',
  error: 'text-error-500',
  info: 'text-blue-light-500',
};

@Component({
  selector: 'app-kpi-card',
  standalone: true,
  imports: [IconComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="surface-card rounded-2xl border p-5 shadow-theme-sm">
      <div class="flex items-center justify-between">
        <div [class]="'flex h-11 w-11 items-center justify-center rounded-xl ' + bgClass">
          <app-icon [name]="icon" [size]="20" [class]="fgClass" />
        </div>
      </div>
      <p class="mt-4 text-sm text-muted">{{ title }}</p>
      <h4 class="mt-1 text-2xl font-bold tabular-nums text-heading">{{ value }}</h4>
      @if (hint) { <p class="mt-1 text-xs text-muted">{{ hint }}</p> }
    </div>
  `,
})
export class KpiCardComponent {
  @Input({ required: true }) title = '';
  @Input({ required: true }) value = '';
  @Input({ required: true }) icon = '';
  @Input() accent: Accent = 'brand';
  @Input() hint?: string;

  get bgClass() {
    return BG[this.accent];
  }
  get fgClass() {
    return FG[this.accent];
  }
}
