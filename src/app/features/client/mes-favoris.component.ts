import { Component, OnInit, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { ToastrService } from 'ngx-toastr';
import { ClientService, BienFavori } from './client.service';
import { PropertyCardComponent } from '../../shared/ui/property-card.component';
import { LucideAngularModule, Heart } from 'lucide-angular';

/**
 * Espace Client — « Mes favoris »
 * Cas d'utilisation : Gérer ses favoris (classe Favori du diagramme).
 * À placer dans : src/app/features/client/mes-favoris.component.ts
 */
@Component({
  selector: 'app-mes-favoris',
  standalone: true,
  imports: [RouterLink, PropertyCardComponent, LucideAngularModule],
  template: `
    <header class="mb-6">
      <h1 class="text-2xl font-extrabold text-ink">Mes favoris</h1>
      <p class="text-sm text-muted mt-0.5">Les biens que vous avez mis de côté</p>
    </header>

    @if (chargement()) {
      <p class="text-muted">Chargement…</p>
    } @else if (favoris().length === 0) {
      <div class="bg-white rounded-2xl shadow-card p-12 text-center">
        <lucide-icon [img]="ic.Heart" [size]="40" class="text-muted mx-auto mb-3" />
        <p class="text-muted">
          Aucun favori. Cliquez sur le ❤️ d'un bien pour l'ajouter ici.
        </p>
      </div>
    } @else {
      <div
        class="grid sm:grid-cols-2 lg:grid-cols-3 gap-5"
        style="animation: apparaitre .3s ease both"
      >
        @for (b of favoris(); track b.id) {
          <div class="relative">
            <a [routerLink]="['/biens', b.id]" class="block">
              <ui-property-card [bien]="b" />
            </a>
            <button
              (click)="retirer(b)"
              title="Retirer des favoris"
              class="absolute top-3 right-3 z-10 w-8 h-8 rounded-full bg-white/90 backdrop-blur
                     grid place-items-center text-danger hover:bg-danger hover:text-white
                     transition-colors"
            >
              <lucide-icon [img]="ic.Heart" [size]="15" />
            </button>
          </div>
        }
      </div>
    }
  `,
  styles: [
    `
      @keyframes apparaitre {
        from {
          opacity: 0;
          transform: translateY(10px);
        }
        to {
          opacity: 1;
          transform: translateY(0);
        }
      }
    `,
  ],
})
export class MesFavorisComponent implements OnInit {
  private service = inject(ClientService);
  private toastr = inject(ToastrService);

  readonly ic = { Heart };
  readonly favoris = signal<BienFavori[]>([]);
  readonly chargement = signal(true);

  ngOnInit(): void {
    this.charger();
  }

  charger(): void {
    this.chargement.set(true);
    this.service.favoris().subscribe({
      next: (f) => {
        this.favoris.set(f);
        this.chargement.set(false);
      },
      error: () => this.chargement.set(false),
    });
  }

  retirer(b: BienFavori): void {
    this.service.toggleFavori(b.id).subscribe({
      next: () => {
        this.toastr.info('Retiré des favoris.');
        this.charger();
      },
      error: () => this.toastr.error('Action impossible.'),
    });
  }
}
