import { Component, input } from '@angular/core';
import { DecimalPipe } from '@angular/common';
import { LucideAngularModule, MapPin, Eye, Heart } from 'lucide-angular';

export interface PropertyCardData {
  titre: string;
  quartier: string;
  prix: number;
  transaction: 'vente' | 'location';
  image: string;
  vues: number;
  favoris: number;
  badge?: string; // 'Nouveau', 'Premium'...
}

@Component({
  selector: 'ui-property-card',
  standalone: true,
  imports: [DecimalPipe, LucideAngularModule],
  template: `
    <article
      class="group bg-white rounded-2xl shadow-card overflow-hidden
                    hover:shadow-card-hover hover:-translate-y-1 transition-all duration-200"
    >
      <!-- Photo -->
      <div class="relative h-40 overflow-hidden">
        <img
          [src]="bien().image"
          [alt]="bien().titre"
          class="w-full h-full object-cover
                    group-hover:scale-105 transition-transform duration-300"
        />
        <span
          class="absolute top-3 left-3 text-[11px] font-bold px-2.5 py-1 rounded-full
                     bg-white/90 backdrop-blur text-primary-dark"
        >
          {{ bien().transaction === 'vente' ? 'À vendre' : 'À louer' }}
        </span>
        @if (bien().badge) {
          <span
            class="absolute top-3 right-3 text-[11px] font-bold px-2.5 py-1
                       rounded-full bg-primary text-white"
          >
            {{ bien().badge }}
          </span>
        }
      </div>

      <!-- Infos -->
      <div class="p-4">
        <h3 class="font-bold text-ink text-sm truncate">{{ bien().titre }}</h3>
        <p class="flex items-center gap-1 text-xs text-muted mt-1">
          <lucide-icon [img]="MapPin" [size]="13" /> {{ bien().quartier }}
        </p>
        <p class="mt-2 text-primary font-extrabold">
          {{ bien().prix | number: '1.0-0' }} FCFA<span class="text-xs font-semibold text-muted">{{
            bien().transaction === 'location' ? ' /mois' : ''
          }}</span>
        </p>
        <div class="flex items-center gap-4 mt-2 text-xs text-muted">
          <span class="flex items-center gap-1">
            <lucide-icon [img]="Eye" [size]="13" /> {{ bien().vues | number }}
          </span>
          <span class="flex items-center gap-1">
            <lucide-icon [img]="Heart" [size]="13" /> {{ bien().favoris }}
          </span>
        </div>
      </div>
    </article>
  `,
})
export class PropertyCardComponent {
  readonly bien = input.required<PropertyCardData>();
  readonly MapPin = MapPin;
  readonly Eye = Eye;
  readonly Heart = Heart;
}
