import { Component, OnInit, OnDestroy, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { PublicService, HomeData } from './public.service';
import { PropertyCardComponent } from '../../shared/ui/property-card.component';
import { PropertiesMapComponent } from '../../shared/ui/properties-map.component';
import {
  LucideAngularModule,
  Search,
  Building2,
  MapPin,
  Tag,
  Key,
  ArrowRight,
  ShieldCheck,
  Users,
  Clock,
  Activity,
  CalendarCheck,
  ClipboardCheck,
  Quote,
  Star,
  BadgeCheck,
} from 'lucide-angular';

interface Temoignage {
  nom: string;
  role: string;
  texte: string;
}

interface Etape {
  icone: any;
  titre: string;
  texte: string;
}

interface Atout {
  icone: any;
  couleur: string;
  titre: string;
  texte: string;
}

@Component({
  selector: 'app-home',
  standalone: true,
  imports: [
    FormsModule,
    RouterLink,
    PropertyCardComponent,
    PropertiesMapComponent,
    LucideAngularModule,
  ],
  template: `
    <!-- ============ HERO ============ -->
    <section class="relative text-white overflow-hidden">
      <!-- Images de fond qui défilent -->
      @for (img of images; track img; let i = $index) {
        <div
          class="absolute inset-0 bg-cover bg-center transition-opacity duration-1000"
          [style.background-image]="'url(' + img + ')'"
          [style.opacity]="i === imageActive() ? 1 : 0"
        ></div>
      }
      <!-- Voile sombre bleu par-dessus pour la lisibilité du texte -->
      <!-- Voile léger pour la lisibilité du texte -->
      <div
        class="absolute inset-0 bg-gradient-to-t from-primary-dark/70 via-primary-dark/30 to-primary-dark/40"
      ></div>

      <div class="relative max-w-[1200px] mx-auto px-4 lg:px-6 py-20 lg:py-32 text-center">
        <h1 class="text-4xl lg:text-6xl font-extrabold mb-4 leading-tight drop-shadow-lg">
          Trouvez le bien de vos rêves<br class="hidden sm:block" />
          à <span class="text-blue-200">Dakar</span>
        </h1>
        <p class="text-lg text-blue-100 max-w-2xl mx-auto mb-8 drop-shadow">
          Villas, appartements, terrains… Des centaines de biens à la vente et à la location,
          sélectionnés pour vous.
        </p>

        <!-- Barre de recherche -->
        <div
          class="bg-white rounded-2xl shadow-card-hover p-2 flex flex-col sm:flex-row gap-2
                    max-w-2xl mx-auto"
        >
          <div class="flex items-center gap-2 px-4 flex-1">
            <lucide-icon [img]="ic.Search" [size]="18" class="text-muted" />
            <input
              type="text"
              [(ngModel)]="recherche"
              (keyup.enter)="chercher()"
              placeholder="Quartier, type de bien…"
              class="w-full py-3 outline-none text-ink text-sm placeholder:text-muted"
            />
          </div>
          <button
            (click)="chercher()"
            class="px-6 py-3 rounded-xl bg-primary text-white font-bold text-sm
                         hover:bg-primary-dark transition-colors"
          >
            Rechercher
          </button>
        </div>

        <!-- Indicateurs du carrousel -->
        <div class="flex items-center justify-center gap-2 mt-8">
          @for (img of images; track img; let i = $index) {
            <button
              (click)="imageActive.set(i)"
              class="h-2 rounded-full transition-all"
              [class]="i === imageActive() ? 'w-8 bg-white' : 'w-2 bg-white/50 hover:bg-white/80'"
              [attr.aria-label]="'Image ' + (i + 1)"
            ></button>
          }
        </div>

        <!-- Repères de confiance -->
        <div class="flex flex-wrap items-center justify-center gap-x-6 gap-y-2 mt-8 text-sm text-blue-100">
          <span class="flex items-center gap-1.5">
            <lucide-icon [img]="ic.BadgeCheck" [size]="16" class="text-blue-200" /> Biens vérifiés
          </span>
          <span class="flex items-center gap-1.5">
            <lucide-icon [img]="ic.ShieldCheck" [size]="16" class="text-blue-200" /> Agents certifiés
          </span>
          <span class="flex items-center gap-1.5">
            <lucide-icon [img]="ic.Building2" [size]="16" class="text-blue-200" /> +500 biens à Dakar
          </span>
        </div>
      </div>
    </section>

    @if (data(); as d) {
      <!-- ============ STATS ============ -->
      <section class="max-w-[1200px] mx-auto px-4 lg:px-6 -mt-10 relative z-10">
        <div class="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <div class="bg-white rounded-2xl shadow-card p-5 text-center">
            <span
              class="w-12 h-12 rounded-xl bg-primary-soft text-primary grid place-items-center mx-auto mb-2"
            >
              <lucide-icon [img]="ic.Building2" [size]="22" />
            </span>
            <p class="text-2xl font-extrabold text-ink">{{ d.stats.biens }}</p>
            <p class="text-xs font-semibold text-muted">Biens disponibles</p>
          </div>
          <div class="bg-white rounded-2xl shadow-card p-5 text-center">
            <span
              class="w-12 h-12 rounded-xl bg-success/10 text-success grid place-items-center mx-auto mb-2"
            >
              <lucide-icon [img]="ic.MapPin" [size]="22" />
            </span>
            <p class="text-2xl font-extrabold text-ink">{{ d.stats.quartiers }}</p>
            <p class="text-xs font-semibold text-muted">Quartiers</p>
          </div>
          <div class="bg-white rounded-2xl shadow-card p-5 text-center">
            <span
              class="w-12 h-12 rounded-xl bg-warning/10 text-warning grid place-items-center mx-auto mb-2"
            >
              <lucide-icon [img]="ic.Tag" [size]="22" />
            </span>
            <p class="text-2xl font-extrabold text-ink">{{ d.stats.ventes }}</p>
            <p class="text-xs font-semibold text-muted">À vendre</p>
          </div>
          <div class="bg-white rounded-2xl shadow-card p-5 text-center">
            <span
              class="w-12 h-12 rounded-xl bg-purple-100 text-purple-600 grid place-items-center mx-auto mb-2"
            >
              <lucide-icon [img]="ic.Key" [size]="22" />
            </span>
            <p class="text-2xl font-extrabold text-ink">{{ d.stats.locations }}</p>
            <p class="text-xs font-semibold text-muted">À louer</p>
          </div>
        </div>
      </section>

      <!-- ============ POURQUOI IMMOPRO ============ -->
      <section class="max-w-[1200px] mx-auto px-4 lg:px-6 py-16">
        <div class="text-center mb-10">
          <span class="inline-block px-3 py-1 rounded-full bg-primary-soft text-primary
                       text-xs font-bold uppercase tracking-wide mb-3">
            Pourquoi nous
          </span>
          <h2 class="text-2xl lg:text-3xl font-extrabold text-ink">
            Une expérience immobilière sans stress
          </h2>
          <p class="text-sm text-muted mt-2 max-w-xl mx-auto">
            De la recherche à la remise des clés, ImmoPro simplifie chaque étape de votre projet.
          </p>
        </div>
        <div class="grid sm:grid-cols-2 lg:grid-cols-4 gap-5">
          @for (a of atouts; track a.titre) {
            <div
              class="bg-white rounded-2xl shadow-card hover:shadow-card-hover hover:-translate-y-1
                     transition-all p-6 text-center"
            >
              <span
                class="w-12 h-12 rounded-xl grid place-items-center mx-auto mb-4"
                [class]="a.couleur"
              >
                <lucide-icon [img]="a.icone" [size]="22" />
              </span>
              <p class="font-bold text-ink mb-1.5">{{ a.titre }}</p>
              <p class="text-sm text-muted leading-relaxed">{{ a.texte }}</p>
            </div>
          }
        </div>
      </section>

      <!-- ============ BIENS EN VEDETTE ============ -->
      <section class="max-w-[1200px] mx-auto px-4 lg:px-6 py-16 bg-surface/60 rounded-[2.5rem]">
        <div class="flex items-end justify-between mb-6">
          <div>
            <span class="inline-block px-3 py-1 rounded-full bg-warning/10 text-warning
                         text-xs font-bold uppercase tracking-wide mb-2">
              Sélection du moment
            </span>
            <h2 class="text-2xl font-extrabold text-ink">Biens en vedette</h2>
            <p class="text-sm text-muted mt-1">Les plus consultés du moment</p>
          </div>
          <a
            routerLink="/biens"
            class="flex items-center gap-1.5 text-sm font-semibold text-primary hover:gap-2.5 transition-all"
          >
            Voir tout <lucide-icon [img]="ic.ArrowRight" [size]="16" />
          </a>
        </div>
        <div class="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
          @for (b of d.vedettes; track b.id) {
            <a [routerLink]="['/biens', b.id]" class="block">
              <ui-property-card [bien]="versCarte(b)" />
            </a>
          }
        </div>
      </section>

      <!-- ============ COMMENT ÇA MARCHE ============ -->
      <section class="max-w-[1200px] mx-auto px-4 lg:px-6 py-16">
        <div class="text-center mb-12">
          <span class="inline-block px-3 py-1 rounded-full bg-primary-soft text-primary
                       text-xs font-bold uppercase tracking-wide mb-3">
            Le parcours
          </span>
          <h2 class="text-2xl lg:text-3xl font-extrabold text-ink">Comment ça marche</h2>
          <p class="text-sm text-muted mt-2">Trois étapes pour trouver votre futur chez-vous</p>
        </div>
        <div class="grid sm:grid-cols-3 gap-8 relative">
          <div class="hidden sm:block absolute top-7 left-[16.5%] right-[16.5%] h-0.5
                      bg-gradient-to-r from-primary-soft via-primary to-primary-soft"></div>
          @for (e of etapes; track e.titre; let i = $index) {
            <div class="relative text-center flex flex-col items-center">
              <span
                class="w-14 h-14 rounded-2xl bg-primary text-white grid place-items-center
                       shadow-card-hover mb-4 relative z-10"
              >
                <lucide-icon [img]="e.icone" [size]="24" />
              </span>
              <span class="text-xs font-bold text-primary mb-1">Étape {{ i + 1 }}</span>
              <p class="font-bold text-ink mb-1.5">{{ e.titre }}</p>
              <p class="text-sm text-muted leading-relaxed max-w-[220px]">{{ e.texte }}</p>
            </div>
          }
        </div>
      </section>

      <!-- ============ CARTE ============ -->
      <section class="bg-surface py-16">
        <div class="max-w-[1200px] mx-auto px-4 lg:px-6">
          <div class="text-center mb-6">
            <span class="inline-block px-3 py-1 rounded-full bg-white text-primary shadow-card
                         text-xs font-bold uppercase tracking-wide mb-3">
              Géolocalisation
            </span>
            <h2 class="text-2xl font-extrabold text-ink">Explorez la carte</h2>
            <p class="text-sm text-muted mt-1">Tous nos biens géolocalisés à Dakar</p>
          </div>

          @if (d.quartiers.length) {
            <div class="flex flex-wrap justify-center gap-2 mb-6">
              @for (q of d.quartiers; track q) {
                <a [routerLink]="['/biens']" [queryParams]="{ quartier: q }"
                   class="px-3.5 py-1.5 rounded-full bg-white text-sm font-semibold text-ink
                          shadow-card hover:bg-primary hover:text-white transition-colors">
                  <lucide-icon [img]="ic.MapPin" [size]="12" class="inline -mt-0.5 mr-1" />{{ q }}
                </a>
              }
            </div>
          }

          <div class="h-[480px] rounded-2xl overflow-hidden shadow-card">
            <ui-properties-map [marqueurs]="d.marqueurs" />
          </div>
        </div>
      </section>

      <!-- ============ TÉMOIGNAGES ============ -->
      <section class="max-w-[1200px] mx-auto px-4 lg:px-6 py-16">
        <div class="text-center mb-10">
          <span class="inline-block px-3 py-1 rounded-full bg-success/10 text-success
                       text-xs font-bold uppercase tracking-wide mb-3">
            Avis
          </span>
          <h2 class="text-2xl lg:text-3xl font-extrabold text-ink">Ce qu'ils en pensent</h2>
          <p class="text-sm text-muted mt-2">Des clients et propriétaires satisfaits à Dakar</p>
        </div>
        <div class="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
          @for (t of temoignages; track t.nom) {
            <div class="bg-white rounded-2xl shadow-card p-6 flex flex-col">
              <lucide-icon [img]="ic.Quote" [size]="26" class="text-primary-soft mb-3" />
              <p class="text-sm text-muted leading-relaxed flex-1 mb-4">{{ t.texte }}</p>
              <div class="flex items-center gap-3">
                <span
                  class="w-10 h-10 rounded-full bg-primary-soft text-primary font-bold
                         grid place-items-center text-sm shrink-0"
                >
                  {{ initiales(t.nom) }}
                </span>
                <div>
                  <p class="text-sm font-bold text-ink">{{ t.nom }}</p>
                  <p class="text-xs text-muted">{{ t.role }}</p>
                </div>
                <div class="ml-auto flex text-warning">
                  @for (s of [1, 2, 3, 4, 5]; track s) {
                    <lucide-icon [img]="ic.Star" [size]="13" />
                  }
                </div>
              </div>
            </div>
          }
        </div>
      </section>

      <!-- ============ CTA ============ -->
      <section class="max-w-[1200px] mx-auto px-4 lg:px-6 py-16">
        <div
          class="relative overflow-hidden bg-gradient-to-br from-primary to-primary-dark
                    rounded-[2rem] p-10 lg:p-16 text-center text-white"
        >
          <div class="absolute -top-16 -right-16 w-56 h-56 bg-white/10 rounded-full blur-2xl"></div>
          <div class="absolute -bottom-16 -left-16 w-56 h-56 bg-white/10 rounded-full blur-2xl"></div>

          <div class="relative">
            <h2 class="text-3xl font-extrabold mb-3">Vous cherchez un bien précis ?</h2>
            <p class="text-blue-100 mb-8 max-w-xl mx-auto">
              Parcourez notre catalogue complet et filtrez selon vos critères.
            </p>
            <div class="flex flex-wrap items-center justify-center gap-3">
              <a
                routerLink="/biens"
                class="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-white text-primary
                        font-bold text-sm shadow-card-hover hover:-translate-y-0.5 transition-all"
              >
                Explorer tous les biens <lucide-icon [img]="ic.ArrowRight" [size]="16" />
              </a>
              <a
                routerLink="/confier-mon-bien"
                class="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-white/10
                        text-white font-bold text-sm border border-white/30
                        hover:bg-white/20 transition-all"
              >
                Confier mon bien
              </a>
            </div>
          </div>
        </div>
      </section>
    }
  `,
})
export class HomeComponent implements OnInit, OnDestroy {
  private service = inject(PublicService);
  private router = inject(Router);

  readonly ic = {
    Search, Building2, MapPin, Tag, Key, ArrowRight,
    ShieldCheck, Users, Clock, Activity, CalendarCheck, ClipboardCheck,
    Quote, Star, BadgeCheck,
  };
  readonly data = signal<HomeData | null>(null);
  recherche = '';

  readonly atouts: Atout[] = [
    {
      icone: ShieldCheck,
      couleur: 'bg-primary-soft text-primary',
      titre: 'Biens vérifiés',
      texte: 'Chaque annonce est contrôlée par notre équipe avant publication.',
    },
    {
      icone: Users,
      couleur: 'bg-success/10 text-success',
      titre: 'Agents dédiés',
      texte: 'Un agent vous accompagne pour organiser vos visites rapidement.',
    },
    {
      icone: Activity,
      couleur: 'bg-warning/10 text-warning',
      titre: 'Suivi en temps réel',
      texte: 'Visites, favoris et paiements centralisés dans votre espace.',
    },
    {
      icone: Clock,
      couleur: 'bg-purple-100 text-purple-600',
      titre: 'Réponse rapide',
      texte: 'Une équipe disponible du lundi au samedi pour vous répondre.',
    },
  ];

  readonly etapes: Etape[] = [
    {
      icone: Search,
      titre: 'Recherchez',
      texte: 'Filtrez par quartier, type et budget pour trouver le bien idéal.',
    },
    {
      icone: CalendarCheck,
      titre: 'Visitez',
      texte: 'Demandez une visite en ligne et échangez avec l’agent.',
    },
    {
      icone: ClipboardCheck,
      titre: 'Emménagez',
      texte: 'Finalisez votre dossier et suivez votre paiement en toute confiance.',
    },
  ];

  readonly temoignages: Temoignage[] = [
    {
      nom: 'Khadija Ndiaye',
      role: 'Cliente, Mermoz',
      texte:
        'J’ai trouvé mon appartement en une semaine. La demande de visite en ligne m’a fait gagner un temps fou.',
    },
    {
      nom: 'Ibrahima Diallo',
      role: 'Propriétaire, Ngor',
      texte:
        'Mon agent gère les visites de ma villa pendant que je suis à l’étranger. Je suis les paiements depuis mon espace.',
    },
    {
      nom: 'Sokhna Fall',
      role: 'Locataire, Sacré-Cœur',
      texte:
        'Des annonces claires, des photos fidèles à la réalité, et un agent très réactif pour organiser la visite.',
    },
  ];

  // ---- Carrousel du hero ----
  readonly images = [

    '/images/image8.jpg',
    '/images/maison.webp',
    '/images/maison2.jpg',
    '/images/image.jpg'
  ];
  readonly imageActive = signal(0);
  private minuteur?: ReturnType<typeof setInterval>;

  ngOnInit(): void {
    this.service.home().subscribe((d) => this.data.set(d));

    // Défilement automatique toutes les 5 secondes
    this.minuteur = setInterval(() => {
      this.imageActive.update((i) => (i + 1) % this.images.length);
    }, 5000);
  }

  ngOnDestroy(): void {
    clearInterval(this.minuteur);
  }

  chercher(): void {
    this.router.navigate(['/biens'], { queryParams: { search: this.recherche || null } });
  }

  initiales(nom: string): string {
    return nom
      .split(' ')
      .map((m) => m[0])
      .join('')
      .slice(0, 2)
      .toUpperCase();
  }

  versCarte(b: any) {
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
