import { Component, OnInit, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { AgentService } from './agent.service';
import { PropertyCardComponent, PropertyCardData } from '../../shared/ui/property-card.component';
import { Property, Pagine } from '../properties/property.service';
import { LucideAngularModule, Search, ChevronLeft, ChevronRight } from 'lucide-angular';

const LABELS: Record<string, string> = {
  en_attente: 'En attente',
  publie: 'Publié',
  loue: 'Loué',
  vendu: 'Vendu',
};

@Component({
  selector: 'app-agent-biens',
  standalone: true,
  imports: [FormsModule, RouterLink, PropertyCardComponent, LucideAngularModule],
  template: `
    <header class="mb-6">
      <h1 class="text-2xl font-extrabold text-ink">Mes biens gérés</h1>
      <p class="text-sm text-muted mt-0.5">
        {{ page()?.total ?? 0 }} bien(s) sous votre responsabilité
      </p>
    </header>

    <div class="bg-white rounded-2xl shadow-card p-4 mb-5 flex flex-wrap items-center gap-3">
      <div
        class="flex items-center gap-2 bg-surface border border-slate-200 rounded-full px-4 py-2 flex-1 min-w-52"
      >
        <lucide-icon [img]="ic.Search" [size]="16" class="text-muted" />
        <input
          type="text"
          [(ngModel)]="recherche"
          (ngModelChange)="chercher()"
          placeholder="Titre, quartier…"
          class="bg-transparent outline-none text-sm w-full placeholder:text-muted text-ink"
        />
      </div>
      <select
        [(ngModel)]="transaction"
        (ngModelChange)="chercher()"
        class="px-4 py-2 rounded-full border border-slate-200 bg-surface text-sm font-semibold text-ink outline-none"
      >
        <option value="">Vente et location</option>
        <option value="vente">À vendre</option>
        <option value="location">À louer</option>
      </select>
    </div>

    @if (chargement()) {
      <p class="text-muted">Chargement…</p>
    } @else if (page(); as p) {
      @if (p.data.length === 0) {
        <div class="bg-white rounded-2xl shadow-card p-12 text-center">
          <p class="text-muted">Aucun bien ne vous est assigné pour ces critères.</p>
        </div>
      } @else {
        <div
          class="grid sm:grid-cols-2 lg:grid-cols-3 gap-4"
          style="animation: apparaitre .3s ease both"
        >
          @for (b of p.data; track b.id) {
            <a [routerLink]="['/agent/biens', b.id]" class="block">
              <ui-property-card [bien]="versCarte(b)" />
            </a>
          }
        </div>

        @if (p.last_page > 1) {
          <div class="flex items-center justify-center gap-3 mt-6 mb-8">
            <button
              (click)="allerPage(p.current_page - 1)"
              [disabled]="p.current_page <= 1"
              class="p-2 rounded-full bg-white shadow-card text-ink disabled:opacity-40 hover:bg-primary-soft transition-colors"
            >
              <lucide-icon [img]="ic.ChevronLeft" [size]="18" />
            </button>
            <span class="text-sm font-semibold text-muted"
              >Page {{ p.current_page }} / {{ p.last_page }}</span
            >
            <button
              (click)="allerPage(p.current_page + 1)"
              [disabled]="p.current_page >= p.last_page"
              class="p-2 rounded-full bg-white shadow-card text-ink disabled:opacity-40 hover:bg-primary-soft transition-colors"
            >
              <lucide-icon [img]="ic.ChevronRight" [size]="18" />
            </button>
          </div>
        }
      }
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
export class AgentBiensComponent implements OnInit {
  private service = inject(AgentService);
  readonly ic = { Search, ChevronLeft, ChevronRight };
  recherche = '';
  transaction = '';
  private pageCourante = 1;
  private minuteur?: ReturnType<typeof setTimeout>;

  readonly page = signal<Pagine<Property> | null>(null);
  readonly chargement = signal(true);

  ngOnInit(): void {
    this.charger();
  }

  chercher(): void {
    clearTimeout(this.minuteur);
    this.minuteur = setTimeout(() => {
      this.pageCourante = 1;
      this.charger();
    }, 300);
  }
  allerPage(n: number): void {
    this.pageCourante = n;
    this.charger();
  }

  charger(): void {
    this.chargement.set(true);
    this.service
      .biens({ search: this.recherche, transaction: this.transaction, page: this.pageCourante })
      .subscribe({
        next: (p) => {
          this.page.set(p);
          this.chargement.set(false);
        },
        error: () => this.chargement.set(false),
      });
  }

  versCarte(b: Property): PropertyCardData {
    return {
      titre: b.titre,
      quartier: b.quartier,
      prix: b.prix,
      transaction: b.transaction,
      image: b.image,
      vues: b.vues,
      favoris: b.favoris,
      badge: b.statut !== 'publie' ? (LABELS[b.statut] ?? b.statut) : undefined,
    };
  }
}
