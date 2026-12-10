import { Component, computed, input } from '@angular/core';
import { Closure, closureText } from '../../core/schedule/class-calendar';

/** "Closed … for winter break. Classes resume …" notice, driven by schedule.json closures. */
@Component({
  selector: 'app-closure-note',
  standalone: true,
  template: `
    <div class="closure-note" [class.centered]="centered()" role="note">
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"
           stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
        <rect x="3" y="4" width="18" height="18" rx="2"/><path d="M16 2v4M8 2v4M3 10h18M9 14l6 6M15 14l-6 6"/>
      </svg>
      <div>
        <strong>Closed {{ text().range }} for {{ closure().label.toLowerCase() }}.</strong>
        @if (!centered()) { <br> } @else { {{ ' ' }} }
        Classes resume {{ text().resume }}.
      </div>
    </div>
  `,
  styleUrls: ['./closure-note.scss']
})
export class ClosureNoteComponent {
  readonly closure = input.required<Closure>();
  readonly centered = input(false);
  protected readonly text = computed(() => closureText(this.closure()));
}
