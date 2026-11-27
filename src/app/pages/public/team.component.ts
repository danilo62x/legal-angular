import { ChangeDetectionStrategy, Component } from '@angular/core';
import { TranslocoModule } from '@jsverse/transloco';
import { usePageTitle } from '@app/core/page-title';
import { LAWYERS } from '@app/data/mock';
import { LawyerCardComponent } from '@app/components/legal/lawyer-card.component';

@Component({
  selector: 'app-team-page',
  standalone: true,
  imports: [TranslocoModule, LawyerCardComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8" *transloco="let t">
      <div class="mx-auto max-w-2xl text-center">
        <h1 class="text-title-md font-bold text-heading">{{ t('teamPage.title') }}</h1>
        <p class="mt-4 text-muted">{{ t('teamPage.subtitle') }}</p>
      </div>

      <div class="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        @for (l of lawyers; track l.id) {
          <app-lawyer-card [lawyer]="l" />
        }
      </div>
    </div>
  `,
})
export class TeamPageComponent {
  protected readonly lawyers = LAWYERS;
  constructor() {
    usePageTitle('nav.team');
  }
}
