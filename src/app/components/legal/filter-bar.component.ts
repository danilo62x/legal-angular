import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { TranslocoModule } from '@jsverse/transloco';
import { LegalService } from '@app/core/services/legal.service';
import type { CaseArea, CaseStatus } from '@app/data/types';
import { IconComponent } from '@app/components/ui/icon-base.component';

const selectClass = 'focus-ring h-10 rounded-lg border border-themed bg-transparent px-3 text-sm text-body';

const AREAS: CaseArea[] = ['civel', 'trabalhista', 'criminal', 'tributario', 'familia'];
const STATUSES: CaseStatus[] = ['ativo', 'suspenso', 'arquivado', 'encerrado'];

/** Filter toolbar wired to the persisted legal-store case filters. */
@Component({
  selector: 'app-filter-bar',
  standalone: true,
  imports: [TranslocoModule, IconComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="surface-card flex flex-wrap items-center gap-2 rounded-xl border p-3" *transloco="let t">
      <div class="relative min-w-[180px] flex-1">
        <span class="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-muted">
          <app-icon name="search" [size]="16" />
        </span>
        <input
          [value]="legal.filters().query"
          (input)="legal.setFilters({ query: $any($event.target).value })"
          [placeholder]="t('filters.search')"
          class="focus-ring h-10 w-full rounded-lg border border-themed bg-transparent py-2 pr-3 pl-9 text-sm text-body"
        />
      </div>

      <select
        [class]="selectClass"
        [value]="legal.filters().area"
        (change)="legal.setFilters({ area: $any($event.target).value })"
      >
        <option value="">{{ t('filters.allAreas') }}</option>
        @for (a of areas; track a) {
          <option [value]="a">{{ 'area.' + a | transloco }}</option>
        }
      </select>

      <select
        [class]="selectClass"
        [value]="legal.filters().status"
        (change)="legal.setFilters({ status: $any($event.target).value })"
      >
        <option value="">{{ t('filters.allStatus') }}</option>
        @for (s of statuses; track s) {
          <option [value]="s">{{ 'caseStatus.' + s | transloco }}</option>
        }
      </select>

      <select
        [class]="selectClass"
        [value]="legal.filters().responsibleId"
        (change)="legal.setFilters({ responsibleId: $any($event.target).value })"
      >
        <option value="">{{ t('filters.allLawyers') }}</option>
        @for (l of legal.lawyers(); track l.id) {
          <option [value]="l.id">{{ l.name }}</option>
        }
      </select>

      <button
        type="button"
        (click)="legal.resetFilters()"
        class="focus-ring inline-flex h-10 items-center gap-1.5 rounded-lg border border-themed px-3 text-sm text-muted transition hover:text-body"
      >
        <app-icon name="refresh-cw" [size]="15" /> {{ t('filters.clear') }}
      </button>
    </div>
  `,
})
export class FilterBarComponent {
  protected legal = inject(LegalService);
  protected readonly selectClass = selectClass;
  protected readonly areas = AREAS;
  protected readonly statuses = STATUSES;
}
