import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';

/** Branded spinner with a label, for waits with nothing to sketch yet (sign-in, access check). */
@Component({
  selector: 'app-loader',
  standalone: true,
  template: `<span class="ring" aria-hidden="true"></span><span>{{ label() }}</span>`,
  styleUrls: ['./loading.scss'],
  host: { role: 'status' },
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class LoaderComponent {
  readonly label = input('Loading…');
}

/** One pulsing placeholder block, sized like the value it stands in for. */
@Component({
  selector: 'app-skel',
  standalone: true,
  template: '',
  styleUrls: ['./loading.scss'],
  host: { 'aria-hidden': 'true', '[style.width]': 'w()', '[style.height]': 'h()' },
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class SkeletonComponent {
  readonly w = input('100%');
  readonly h = input('12px');
}

/** Placeholder list rows shaped like .rows .row (optional avatar, title line, sub line). */
@Component({
  selector: 'app-skel-rows',
  standalone: true,
  imports: [SkeletonComponent],
  template: `
    <span class="sr">Loading…</span>
    @for (i of list(); track i) {
      <div class="row" aria-hidden="true">
        @if (avatar()) { <app-skel class="skel-av"w="32px" h="32px" /> }
        <div class="lines">
          <app-skel [w]="i % 2 ? '46%' : '62%'" h="12px" />
          <app-skel [w]="i % 2 ? '30%' : '38%'" h="10px" />
        </div>
      </div>
    }
  `,
  styleUrls: ['./loading.scss'],
  host: { role: 'status' },
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class SkeletonRowsComponent {
  readonly rows = input(3);
  readonly avatar = input(true);
  protected readonly list = computed(() => Array.from({ length: this.rows() }, (_, i) => i));
}

/** Reassurance that shows only if a load runs past ~6s (the dashboard's Sheets fetch can). */
@Component({
  selector: 'app-slow-note',
  standalone: true,
  template: `Still loading. This can take a few seconds.`,
  styleUrls: ['./loading.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class SlowNoteComponent {}

export const LOADING = [LoaderComponent, SkeletonComponent, SkeletonRowsComponent, SlowNoteComponent] as const;
