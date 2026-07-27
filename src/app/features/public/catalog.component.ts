import { Component, OnDestroy, OnInit, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { PublicService, BienPublic } from './public.service';
import { PropertyCardComponent } from '../../shared/ui/property-card.component';
import { Pagine } from '../properties/property.service';
import {
  LucideAngularModule,
  Search,
  ChevronLeft,
  ChevronRight,
  SlidersHorizontal,
  Tag,
  Key,
  Building2,
  RotateCcw,
  ArrowUpDown,
  X,
} from 'lucide-angular';

@Component({
  selector: 'app-catalog',
  standalone: true,
  imports: [FormsModule, RouterLink, PropertyCardComponent, LucideAngularModule],
  template: `
    <!-- ---- En-tête ---- -->
    <section class="relative text-white overflow-hidden">
      @for (img of images; track img; let i = $index) {
        <div
          class="absolute inset-0 bg-cover bg-center transition-opacity duration-1000"
          [style.background-image]="'url(' + img + ')'"
          [style.opacity]="i === imageActive() ? 1 : 0"
        ></div>
      }
      <div class="absolute inset-0 bg-gradient-to-br from-primary-dark/90 to-primary/80"></div>
      <div class="absolute -top-20 -right-16 w-72 h-72 bg-white/10 rounded-full blur-3xl"></div>
      <div class="absolute -bottom-24 -left-16 w-72 h-72 bg-blue-400/10 rounded-full blur-3xl"></div>
      <div class="relative max-w-[1200px] mx-auto px-4 lg:px-6 pt-14 pb-24 text-center">
        <span
          class="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/15
                 text-xs font-bold uppercase tracking-wide mb-3"
        >
          <lucide-icon [img]="icoTransaction()" [size]="12" /> Catalogue
        </span>
        <h1 class="text-3xl lg:text-4xl font-extrabold mb-2">{{ titre() }}</h1>
        <p class="text-blue-100">{{ page()?.total ?? 0 }} bien(s) disponible(s) à Dakar</p>
      </div>
    </section>

    <div class="max-w-[1200px] mx-auto px-4 lg:px-6 -mt-14 relative z-10 pb-16">
      <!-- ---- Barre de filtres rapides (haut) ---- -->
      <div
        class="bg-white rounded-2xl shadow-card-hover p-4 mb-6 flex flex-wrap items-center gap-3
               animate-[glisserBas_.35s_ease_both]"
      >
        <div
          class="flex items-center gap-2 bg-surface border border-slate-200
                    rounded-full px-4 py-2.5 flex-1 min-w-52"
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

        <div class="flex items-center gap-1 bg-surface rounded-full p-1">
          <button
            (click)="definirTransaction('')"
            class="chip-onglet"
            [class.chip-onglet-actif]="transaction === ''"
          >
            Tous
          </button>
          <button
            (click)="definirTransaction('vente')"
            class="chip-onglet"
            [class.chip-onglet-actif]="transaction === 'vente'"
          >
            <lucide-icon [img]="ic.Tag" [size]="13" class="inline -mt-0.5 mr-1" />Vente
          </button>
          <button
            (click)="definirTransaction('location')"
            class="chip-onglet"
            [class.chip-onglet-actif]="transaction === 'location'"
          >
            <lucide-icon [img]="ic.Key" [size]="13" class="inline -mt-0.5 mr-1" />Location
          </button>
        </div>

        <div class="flex items-center gap-2 px-3 py-2 rounded-full border border-slate-200 bg-surface">
          <lucide-icon [img]="ic.ArrowUpDown" [size]="14" class="text-muted" />
          <select
            [(ngModel)]="tri"
            (ngModelChange)="filtrer()"
            class="bg-transparent outline-none text-sm font-semibold text-ink"
          >
            <option value="recent">Plus récents</option>
            <option value="prix_asc">Prix croissant</option>
            <option value="prix_desc">Prix décroissant</option>
            <option value="vues">Plus populaires</option>
          </select>
        </div>

        <button
          (click)="filtresOuverts.set(!filtresOuverts())"
          class="lg:hidden flex items-center gap-2 px-4 py-2.5 rounded-full bg-primary-soft
                 text-primary text-sm font-semibold hover:bg-primary hover:text-white transition-colors"
        >
          <lucide-icon [img]="filtresOuverts() ? ic.X : ic.SlidersHorizontal" [size]="15" />
          Filtres
        </button>
      </div>

      <div class="grid lg:grid-cols-[270px_1fr] gap-6 items-start">
        <!-- ---- Filtres détaillés (gauche) ---- -->
        <aside
          [class]="filtresOuverts() ? 'block' : 'hidden lg:block'"
          class="bg-white rounded-2xl shadow-card-hover p-5 lg:sticky lg:top-24
                 animate-[glisserDroite_.35s_ease_both]"
        >
          <div class="flex items-center justify-between mb-5">
            <span class="flex items-center gap-2 font-bold text-ink">
              <lucide-icon [img]="ic.SlidersHorizontal" [size]="16" class="text-primary" /> Affiner
            </span>
            <button
              (click)="reinitialiser()"
              title="Réinitialiser"
              class="p-1.5 rounded-lg text-muted hover:bg-surface hover:text-primary transition-colors"
            >
              <lucide-icon [img]="ic.RotateCcw" [size]="15" />
            </button>
          </div>

          <label class="lbl">Type de bien</label>
          <select [(ngModel)]="type" (ngModelChange)="filtrer()" class="inp mb-4">
            <option value="">Tous les types</option>
            <option value="villa">Villa</option>
            <option value="appartement">Appartement</option>
            <option value="studio">Studio</option>
            <option value="terrain">Terrain</option>
            <option value="local">Local</option>
          </select>

          <label class="lbl">Quartier</label>
          <select [(ngModel)]="quartier" (ngModelChange)="filtrer()" class="inp mb-4">
            <option value="">Tous les quartiers</option>
            @for (q of quartiers(); track q) {
              <option [value]="q">{{ q }}</option>
            }
          </select>

          <label class="lbl">Budget (FCFA)</label>
          <div class="grid grid-cols-2 gap-2">
            <input
              type="number"
              min="0"
              [(ngModel)]="prixMin"
              (ngModelChange)="chercher()"
              placeholder="Min"
              class="inp"
            />
            <input
              type="number"
              min="0"
              [(ngModel)]="prixMax"
              (ngModelChange)="chercher()"
              placeholder="Max"
              class="inp"
            />
          </div>
        </aside>

        <!-- ---- Résultats ---- -->
        <div>
          @if (chargement()) {
            <p class="text-muted">Chargement…</p>
          } @else if (page(); as p) {
            @if (p.data.length === 0) {
              <div class="bg-white rounded-2xl shadow-card p-12 text-center">
                <span
                  class="w-14 h-14 rounded-2xl bg-primary-soft text-primary grid place-items-center
                         mx-auto mb-4"
                >
                  <lucide-icon [img]="ic.Search" [size]="24" />
                </span>
                <p class="font-bold text-ink mb-1">Aucun bien ne correspond à votre recherche</p>
                <p class="text-sm text-muted">Essayez d'élargir vos critères de recherche.</p>
              </div>
            } @else {
              <div class="grid sm:grid-cols-2 xl:grid-cols-3 gap-5 mb-2">
                @for (b of p.data; track b.id; let i = $index) {
                  <a
                    [routerLink]="['/biens', b.id]"
                    class="block apparaitre-carte"
                    [style.animation-delay.ms]="i * 60"
                  >
                    <ui-property-card [bien]="versCarte(b)" />
                  </a>
                }
              </div>

              @if (p.last_page > 1) {
                <div class="flex items-center justify-center gap-3 mt-8">
                  <button
                    (click)="allerPage(p.current_page - 1)"
                    [disabled]="p.current_page <= 1"
                    class="p-2 rounded-full bg-white shadow-card text-ink
                                 disabled:opacity-40 hover:bg-primary hover:text-white transition-colors"
                  >
                    <lucide-icon [img]="ic.ChevronLeft" [size]="18" />
                  </button>
                  <span class="text-sm font-semibold text-muted bg-white px-4 py-2 rounded-full shadow-card">
                    Page {{ p.current_page }} / {{ p.last_page }}
                  </span>
                  <button
                    (click)="allerPage(p.current_page + 1)"
                    [disabled]="p.current_page >= p.last_page"
                    class="p-2 rounded-full bg-white shadow-card text-ink
                                 disabled:opacity-40 hover:bg-primary hover:text-white transition-colors"
                  >
                    <lucide-icon [img]="ic.ChevronRight" [size]="18" />
                  </button>
                </div>
              }
            }
          }
        </div>
      </div>
    </div>
  `,
  styles: [
    `
      .lbl {
        display: block;
        font-size: 11px;
        font-weight: 700;
        color: var(--color-muted);
        text-transform: uppercase;
        letter-spacing: 0.05em;
        margin-bottom: 6px;
      }
      .inp {
        width: 100%;
        box-sizing: border-box;
        padding: 10px 12px;
        border-radius: 10px;
        border: 1px solid #e2e8f0;
        background: var(--color-surface);
        font-size: 13px;
        color: var(--color-ink);
        outline: none;
      }
      .chip-onglet {
        padding: 8px 14px;
        border-radius: 999px;
        font-size: 13px;
        font-weight: 700;
        color: var(--color-muted);
        transition: all 0.2s;
        white-space: nowrap;
      }
      .chip-onglet:hover {
        color: var(--color-primary);
      }
      .chip-onglet-actif,
      .chip-onglet-actif:hover {
        background: var(--color-primary);
        color: #fff;
        box-shadow: 0 2px 8px rgb(37 99 235 / 0.35);
      }
      .apparaitre-carte {
        opacity: 0;
        animation: apparaitre 0.45s ease both;
      }
      @keyframes apparaitre {
        from {
          opacity: 0;
          transform: translateY(14px);
        }
        to {
          opacity: 1;
          transform: translateY(0);
        }
      }
      @keyframes glisserBas {
        from {
          opacity: 0;
          transform: translateY(-14px);
        }
        to {
          opacity: 1;
          transform: translateY(0);
        }
      }
      @keyframes glisserDroite {
        from {
          opacity: 0;
          transform: translateX(-14px);
        }
        to {
          opacity: 1;
          transform: translateX(0);
        }
      }
    `,
  ],
})
export class CatalogComponent implements OnInit, OnDestroy {
  private service = inject(PublicService);
  private route = inject(ActivatedRoute);
  private router = inject(Router);

  readonly ic = {
    Search, ChevronLeft, ChevronRight, SlidersHorizontal, Tag, Key, Building2, RotateCcw,
    ArrowUpDown, X,
  };

  recherche = '';
  transaction = '';
  type = '';
  quartier = '';
  prixMin: number | null = null;
  prixMax: number | null = null;
  tri = 'recent';
  private pageCourante = 1;
  private minuteur?: ReturnType<typeof setTimeout>;

  readonly page = signal<Pagine<BienPublic> | null>(null);
  readonly quartiers = signal<string[]>([]);
  readonly chargement = signal(true);
  readonly filtresOuverts = signal(false);

  readonly images = [
    '/images/image.jpg',
    '/images/maison3.avif',
    '/images/frames-for-your-heart-2d4lAQAlbDA-unsplash.jpg',
    '/images/login2.webp',
  ];
  readonly imageActive = signal(0);
  private minuteurCarrousel?: ReturnType<typeof setInterval>;

  ngOnInit(): void {
    // Lit les filtres depuis l'URL (venant de la navbar : Acheter/Louer/recherche)
    this.route.queryParams.subscribe((params) => {
      this.transaction = params['transaction'] ?? '';
      this.recherche = params['search'] ?? '';
      this.type = params['type'] ?? '';
      this.quartier = params['quartier'] ?? '';
      this.prixMin = params['prixMin'] ? Number(params['prixMin']) : null;
      this.prixMax = params['prixMax'] ? Number(params['prixMax']) : null;
      this.tri = params['tri'] ?? 'recent';
      this.pageCourante = 1;
      this.charger();
    });

    // Charge la liste des quartiers pour le filtre
    this.service.home().subscribe((d) => this.quartiers.set(d.quartiers));

    this.minuteurCarrousel = setInterval(() => {
      this.imageActive.update((i) => (i + 1) % this.images.length);
    }, 5000);
  }

  ngOnDestroy(): void {
    clearInterval(this.minuteurCarrousel);
  }

  titre(): string {
    if (this.transaction === 'vente') return 'Biens à vendre';
    if (this.transaction === 'location') return 'Biens à louer';
    return 'Tous nos biens';
  }

  icoTransaction() {
    if (this.transaction === 'vente') return this.ic.Tag;
    if (this.transaction === 'location') return this.ic.Key;
    return this.ic.Building2;
  }

  definirTransaction(valeur: string): void {
    this.transaction = valeur;
    this.filtrer();
  }

  reinitialiser(): void {
    this.recherche = '';
    this.transaction = '';
    this.type = '';
    this.quartier = '';
    this.prixMin = null;
    this.prixMax = null;
    this.tri = 'recent';
    this.filtrer();
  }

  chercher(): void {
    clearTimeout(this.minuteur);
    this.minuteur = setTimeout(() => this.filtrer(), 300);
  }

  filtrer(): void {
    // Met à jour l'URL (pour que les filtres soient partageables / rechargeables)
    this.router.navigate(['/biens'], {
      queryParams: {
        transaction: this.transaction || null,
        type: this.type || null,
        quartier: this.quartier || null,
        search: this.recherche || null,
        prixMin: this.prixMin || null,
        prixMax: this.prixMax || null,
        tri: this.tri !== 'recent' ? this.tri : null,
      },
    });
  }

  allerPage(n: number): void {
    this.pageCourante = n;
    this.charger();
  }

  charger(): void {
    this.chargement.set(true);
    this.service
      .properties({
        search: this.recherche,
        transaction: this.transaction,
        type: this.type,
        quartier: this.quartier,
        prixMin: this.prixMin ?? undefined,
        prixMax: this.prixMax ?? undefined,
        tri: this.tri,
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

  versCarte(b: BienPublic) {
    return {
      titre: b.titre,
      quartier: b.quartier,
      prix: b.prix,
      transaction: b.transaction,
      image: b.image,
      vues: b.vues,
      favoris: b.favoris,
    };
  }
}
