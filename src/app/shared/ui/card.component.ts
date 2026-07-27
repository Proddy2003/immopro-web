import { Component, input } from '@angular/core';

@Component({
  selector: 'ui-card',
  standalone: true,
  template: `
    <div class="bg-white rounded-2xl p-6 shadow-card h-full">
      @if (titre()) {
        <div class="flex items-center justify-between mb-4">
          <h2 class="text-base font-bold text-ink">{{ titre() }}</h2>
          @if (sousTitre()) {
            <span
              class="text-xs font-semibold text-muted bg-surface
                         px-3 py-1.5 rounded-full"
              >{{ sousTitre() }}</span
            >
          }
        </div>
      }
      <ng-content />
    </div>
  `,
})
export class CardComponent {
  readonly titre = input('');
  readonly sousTitre = input('');
}
