import { ChangeDetectionStrategy, Component, Input } from '@angular/core';
import { TranslocoModule } from '@jsverse/transloco';
import type { CaseArea } from '@app/data/types';
import { BadgeComponent } from '@app/components/ui/badge.component';

type Color = 'brand' | 'success' | 'warning' | 'error' | 'gray';

const AREA_COLOR: Record<CaseArea, Color> = {
  civel: 'brand',
  trabalhista: 'success',
  criminal: 'error',
  tributario: 'warning',
  familia: 'gray',
};

const AREA_ICON: Record<CaseArea, string> = {
  civel: 'scale',
  trabalhista: 'briefcase',
  criminal: 'shield',
  tributario: 'percent',
  familia: 'users',
};

@Component({
  selector: 'app-area-badge',
  standalone: true,
  imports: [TranslocoModule, BadgeComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <app-badge [color]="color" [icon]="icon ? iconName : undefined">{{ 'area.' + area | transloco }}</app-badge>
  `,
})
export class AreaBadgeComponent {
  @Input({ required: true }) area!: CaseArea;
  @Input() icon = true;

  get color() {
    return AREA_COLOR[this.area];
  }
  get iconName() {
    return AREA_ICON[this.area];
  }
}
