import { Component, OnInit, input, signal } from '@angular/core';
import { DecimalPipe } from '@angular/common';
import { LucideAngularModule, LucideIconData } from 'lucide-angular';

@Component({
  selector: 'ui-kpi-card',
  standalone: true,
  imports: [DecimalPipe, LucideAngularModule],
  template: `
    <div
      class="bg-white rounded-2xl p-5 shadow-card hover:shadow-card-hover
                hover:-translate-y-0.5 transition-all duration-200"
    >
      <div class="flex items-center justify-between">
        <span class="w-11 h-11 rounded-xl grid place-items-center" [class]="fond()">
          <lucide-icon [img]="icone()" [size]="20" [class]="couleur()" />
        </span>
        @if (tendance() !== 0) {
          <span
            class="text-xs font-bold px-2 py-1 rounded-full"
            [class]="tendance() > 0 ? 'bg-success/10 text-success' : 'bg-danger/10 text-danger'"
          >
            {{ tendance() > 0 ? '+' : '' }}{{ tendance() }} %
          </span>
        }
      </div>
      <p class="mt-3 text-sm font-semibold text-muted">{{ label() }}</p>
      <p class="text-2xl font-extrabold text-ink tabular-nums">
        {{ valeurAnimee() | number: '1.0-0'
        }}<span class="text-sm font-bold text-muted ml-1">{{ suffixe() }}</span>
      </p>
    </div>
  `,
})
export class KpiCardComponent implements OnInit {
  /* ---- Entrées ---- */
  readonly label = input.required<string>();
  readonly valeur = input.required<number>();
  readonly icone = input.required<LucideIconData>();
  readonly suffixe = input('');
  readonly tendance = input(0); // % vs mois dernier
  readonly fond = input('bg-primary-soft'); // couleur du carré icône
  readonly couleur = input('text-primary');

  /* ---- Compteur animé ---- */
  readonly valeurAnimee = signal(0);

  ngOnInit(): void {
    const cible = this.valeur();
    const duree = 900; // ms
    const debut = performance.now();

    const animer = (t: number) => {
      const progression = Math.min((t - debut) / duree, 1);
      // easing easeOutCubic : rapide au début, doux à la fin
      const eased = 1 - Math.pow(1 - progression, 3);
      this.valeurAnimee.set(Math.round(cible * eased));
      if (progression < 1) requestAnimationFrame(animer);
    };
    requestAnimationFrame(animer);
  }
}
