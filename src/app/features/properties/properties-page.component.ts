import { Component, OnInit, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { ToastrService } from 'ngx-toastr';
import { CardComponent } from '../../shared/ui/card.component';
import { PropertyCardComponent, PropertyCardData } from '../../shared/ui/property-card.component';
import { PropertyService, Property, Pagine } from './property.service';
import {
  LucideAngularModule,
  Search,
  ChevronLeft,
  ChevronRight,
  Plus,
  Pencil,
  Trash2,
  EyeOff,
  Eye,
} from 'lucide-angular';

@Component({
  selector: 'app-properties-page',
  standalone: true,
  imports: [FormsModule, RouterLink, CardComponent, PropertyCardComponent, LucideAngularModule],
  template: `
    <!-- ---- En-tête ---- -->
    <header class="mb-6 flex items-end justify-between flex-wrap gap-3">
      <div>
        <h1 class="text-2xl font-extrabold text-ink">Gestion des biens</h1>
        <p class="text-sm text-muted mt-0.5">{{ page()?.total ?? 0 }} biens dans le portefeuille</p>
      </div>
      <a
        routerLink="/admin/biens/nouveau"
        class="flex items-center gap-2 px-4 py-2 rounded-full bg-primary text-white
                text-sm font-semibold shadow-card hover:bg-primary-dark transition-colors"
      >
        <lucide-icon [img]="ic.Plus" [size]="16" /> Ajouter un bien
      </a>
    </header>

    <!-- ---- Filtres ---- -->
    <div class="bg-white rounded-2xl shadow-card p-4 mb-5 flex flex-wrap items-center gap-3">
      <div
        class="flex items-center gap-2 bg-surface border border-slate-200
                  rounded-full px-4 py-2 flex-1 min-w-52"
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
        [(ngModel)]="type"
        (ngModelChange)="chercher()"
        class="px-4 py-2 rounded-full border border-slate-200 bg-surface
                     text-sm font-semibold text-ink outline-none"
      >
        <option value="">Tous les types</option>
        <option value="villa">Villa</option>
        <option value="appartement">Appartement</option>
        <option value="studio">Studio</option>
        <option value="terrain">Terrain</option>
        <option value="local">Local</option>
      </select>

      <select
        [(ngModel)]="transaction"
        (ngModelChange)="chercher()"
        class="px-4 py-2 rounded-full border border-slate-200 bg-surface
                     text-sm font-semibold text-ink outline-none"
      >
        <option value="">Vente et location</option>
        <option value="vente">À vendre</option>
        <option value="location">À louer</option>
      </select>
    </div>

    <!-- ---- Grille ---- -->
    @if (chargement()) {
      <p class="text-muted">Chargement…</p>
    } @else if (page(); as p) {
      @if (p.data.length === 0) {
        <ui-card>
          <p class="text-muted text-center py-8">Aucun bien ne correspond à ces critères.</p>
        </ui-card>
      } @else {
        <div
          class="grid sm:grid-cols-2 lg:grid-cols-3 gap-4"
          style="animation: apparaitre .3s ease both"
        >
          @for (b of p.data; track b.id) {
            <div class="relative group">
              <a [routerLink]="['/admin/biens', b.id]" class="block">
                <ui-property-card [bien]="versCarte(b)" />
              </a>
              <!-- Actions au survol -->
              <div
                class="absolute top-3 right-3 flex gap-1.5 opacity-0 group-hover:opacity-100
                          transition-opacity"
              >
                <a
                  [routerLink]="['/admin/biens', b.id, 'modifier']"
                  title="Modifier"
                  class="w-8 h-8 rounded-full bg-white/95 shadow-card grid place-items-center
                          text-ink hover:bg-primary hover:text-white transition-colors"
                >
                  <lucide-icon [img]="ic.Pencil" [size]="14" />
                </a>
                <button
                  (click)="basculer(b)"
                  [title]="b.statut === 'publie' ? 'Dépublier' : 'Publier'"
                  class="w-8 h-8 rounded-full bg-white/95 shadow-card grid place-items-center
                               text-ink hover:bg-warning hover:text-white transition-colors"
                >
                  <lucide-icon [img]="b.statut === 'publie' ? ic.EyeOff : ic.Eye" [size]="14" />
                </button>
                <button
                  (click)="suppressionId.set(b.id)"
                  title="Supprimer"
                  class="w-8 h-8 rounded-full bg-white/95 shadow-card grid place-items-center
                               text-ink hover:bg-danger hover:text-white transition-colors"
                >
                  <lucide-icon [img]="ic.Trash2" [size]="14" />
                </button>
              </div>
            </div>
          }
        </div>

        <!-- ---- Pagination ---- -->
        <div class="flex items-center justify-center gap-3 mt-6 mb-8">
          <button
            (click)="allerPage(p.current_page - 1)"
            [disabled]="p.current_page <= 1"
            class="p-2 rounded-full bg-white shadow-card text-ink
                         disabled:opacity-40 hover:bg-primary-soft transition-colors"
          >
            <lucide-icon [img]="ic.ChevronLeft" [size]="18" />
          </button>
          <span class="text-sm font-semibold text-muted">
            Page {{ p.current_page }} / {{ p.last_page }}
          </span>
          <button
            (click)="allerPage(p.current_page + 1)"
            [disabled]="p.current_page >= p.last_page"
            class="p-2 rounded-full bg-white shadow-card text-ink
                         disabled:opacity-40 hover:bg-primary-soft transition-colors"
          >
            <lucide-icon [img]="ic.ChevronRight" [size]="18" />
          </button>
        </div>
      }
    }

    <!-- ---- Confirmation de suppression ---- -->
    @if (suppressionId()) {
      <div
        class="fixed inset-0 z-50 bg-primary-dark/40 backdrop-blur-sm
                  grid place-items-center p-4"
        (click)="suppressionId.set(null)"
      >
        <div
          class="bg-white rounded-3xl shadow-card-hover p-7 max-w-sm w-full text-center"
          (click)="$event.stopPropagation()"
        >
          <span
            class="w-14 h-14 rounded-full bg-danger/10 text-danger grid place-items-center
                       mx-auto mb-4"
          >
            <lucide-icon [img]="ic.Trash2" [size]="24" />
          </span>
          <h3 class="font-extrabold text-ink text-lg">Supprimer ce bien ?</h3>
          <p class="text-sm text-muted mt-1 mb-6">
            Cette action est définitive. Les photos et données associées seront supprimées.
          </p>
          <div class="flex gap-3">
            <button
              (click)="suppressionId.set(null)"
              class="flex-1 py-2.5 rounded-xl border border-slate-200 text-sm font-semibold
                           text-muted hover:border-ink hover:text-ink transition-colors"
            >
              Annuler
            </button>
            <button
              (click)="confirmerSuppression()"
              [disabled]="suppressionEnCours()"
              class="flex-1 py-2.5 rounded-xl bg-danger text-white text-sm font-bold
                           hover:bg-red-600 transition-colors
                           disabled:opacity-50 disabled:cursor-wait"
            >
              {{ suppressionEnCours() ? 'Suppression…' : 'Supprimer' }}
            </button>
          </div>
        </div>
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
export class PropertiesPageComponent implements OnInit {
  private service = inject(PropertyService);
  private toastr = inject(ToastrService);

  readonly ic = { Search, ChevronLeft, ChevronRight, Plus, Pencil, Trash2, EyeOff, Eye };

  recherche = '';
  type = '';
  transaction = '';
  private pageCourante = 1;
  private minuteur?: ReturnType<typeof setTimeout>;

  readonly page = signal<Pagine<Property> | null>(null);
  readonly chargement = signal(true);
  readonly suppressionId = signal<number | null>(null);
  readonly suppressionEnCours = signal(false);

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
      .lister({
        search: this.recherche,
        type: this.type,
        transaction: this.transaction,
        page: this.pageCourante,
      })
      .subscribe({
        next: (p) => {
          this.page.set(p);
          this.chargement.set(false);
        },
        error: () => this.chargement.set(false),
      });
  }

  basculer(b: Property): void {
    this.service.basculerStatut(b.id).subscribe({
      next: () => {
        this.toastr.success(b.statut === 'publie' ? 'Bien dépublié.' : 'Bien publié ! 🎉');
        this.charger();
      },
      error: () => this.toastr.error('Impossible de changer le statut.'),
    });
  }

  confirmerSuppression(): void {
    const id = this.suppressionId();
    if (!id || this.suppressionEnCours()) return;
    this.suppressionEnCours.set(true);
    this.service.supprimer(id).subscribe({
      next: () => {
        this.toastr.success('Le bien a été supprimé.');
        this.suppressionId.set(null);
        this.suppressionEnCours.set(false);
        this.charger();
      },
      error: () => {
        this.toastr.error('Impossible de supprimer ce bien.');
        this.suppressionEnCours.set(false);
      },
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
      badge: b.statut !== 'publie' ? b.statut : undefined,
    };
  }
}
