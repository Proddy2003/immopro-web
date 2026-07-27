import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { DecimalPipe } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { ToastrService } from 'ngx-toastr';
import { PublicService } from './public.service';
import { PropertyDetail } from '../properties/property.service';
import { PropertiesMapComponent } from '../../shared/ui/properties-map.component';
import { AuthService } from '../../core/services/auth.service';
import { ClientService } from '../client/client.service';
import {
  LucideAngularModule, ArrowLeft, MapPin, Eye, Heart,
  BedDouble, Bath, Ruler, Building, Car, CalendarDays, Check, CalendarPlus,
} from 'lucide-angular';

@Component({
  selector: 'app-bien-detail',
  standalone: true,
  imports: [DecimalPipe, FormsModule, RouterLink, PropertiesMapComponent, LucideAngularModule],
  template: `
    @if (bien(); as b) {
      <div class="max-w-[1200px] mx-auto px-4 lg:px-6 py-8">
        <!-- ---- En-tête ---- -->
        <header class="mb-5 flex items-start justify-between flex-wrap gap-3">
          <div>
            <a routerLink="/biens"
               class="inline-flex items-center gap-1.5 text-sm font-semibold text-muted
                      hover:text-primary transition-colors mb-2">
              <lucide-icon [img]="ic.ArrowLeft" [size]="16" /> Retour aux biens
            </a>
            <h1 class="text-2xl font-extrabold text-ink">{{ b.titre }}</h1>
            <p class="flex items-center gap-1.5 text-sm text-muted mt-1">
              <lucide-icon [img]="ic.MapPin" [size]="14" /> {{ b.quartier }}, Dakar
              <span class="mx-1">·</span>
              <lucide-icon [img]="ic.Eye" [size]="14" /> {{ b.vues | number }} vues
              <span class="mx-1">·</span>
              <lucide-icon [img]="ic.Heart" [size]="14" /> {{ b.favoris }} favoris
            </p>
          </div>
          <button (click)="basculerFavori()"
                  class="flex items-center gap-2 px-4 py-2 rounded-full text-sm font-semibold
                         shadow-card transition-colors"
                  [class]="estFavori()
                    ? 'bg-danger text-white'
                    : 'bg-white text-danger hover:bg-danger hover:text-white'">
            <lucide-icon [img]="ic.Heart" [size]="16" />
            {{ estFavori() ? 'Dans vos favoris' : 'Ajouter aux favoris' }}
          </button>
        </header>

        <!-- ---- Galerie ---- -->
        <section class="grid lg:grid-cols-3 gap-3 mb-5"
                 style="animation: apparaitre .35s ease both">
          <div class="lg:col-span-2 rounded-2xl overflow-hidden shadow-card h-96">
            <img [src]="imagePrincipale()" [alt]="b.titre"
                 class="w-full h-full object-cover" />
          </div>
          <div class="grid grid-cols-3 lg:grid-cols-2 gap-3 lg:h-96 content-start">
            @for (img of b.images; track img.id; let i = $index) {
              <button (click)="imageActive.set(i)"
                      class="rounded-xl overflow-hidden h-24 lg:h-[7.3rem] border-2 transition-colors"
                      [class]="imageActive() === i ? 'border-primary' : 'border-transparent'">
                <img [src]="img.chemin" class="w-full h-full object-cover" />
              </button>
            }
          </div>
        </section>

        <div class="grid lg:grid-cols-3 gap-4 mb-8">
          <!-- ---- Colonne principale ---- -->
          <div class="lg:col-span-2 flex flex-col gap-4"
               style="animation: apparaitre .35s ease .1s both">

            <!-- Caractéristiques -->
            <div class="bg-white rounded-2xl shadow-card p-6">
              <h2 class="font-bold text-ink mb-4">Caractéristiques</h2>
              <div class="grid grid-cols-2 sm:grid-cols-3 gap-4">
                @for (c of caracteristiques(); track c.label) {
                  <div class="flex items-center gap-3">
                    <span class="w-10 h-10 rounded-xl bg-primary-soft text-primary
                                 grid place-items-center">
                      <lucide-icon [img]="c.icone" [size]="18" />
                    </span>
                    <div>
                      <p class="text-sm font-bold text-ink">{{ c.valeur }}</p>
                      <p class="text-xs text-muted">{{ c.label }}</p>
                    </div>
                  </div>
                }
              </div>
            </div>

            <!-- Description -->
            <div class="bg-white rounded-2xl shadow-card p-6">
              <h2 class="font-bold text-ink mb-3">Description</h2>
              <p class="text-sm text-muted leading-relaxed whitespace-pre-line">
                {{ b.description || 'Aucune description.' }}
              </p>
            </div>

            <!-- Équipements -->
            @if (b.equipements?.length) {
              <div class="bg-white rounded-2xl shadow-card p-6">
                <h2 class="font-bold text-ink mb-4">Équipements et commodités</h2>
                <div class="grid grid-cols-2 sm:grid-cols-3 gap-3">
                  @for (eq of b.equipements; track eq) {
                    <span class="flex items-center gap-2 text-sm font-semibold text-ink">
                      <span class="w-5 h-5 rounded-full bg-success/10 text-success
                                   grid place-items-center">
                        <lucide-icon [img]="ic.Check" [size]="12" />
                      </span>
                      {{ eq }}
                    </span>
                  }
                </div>
              </div>
            }
          </div>

          <!-- ---- Colonne latérale ---- -->
          <div class="flex flex-col gap-4"
               style="animation: apparaitre .35s ease .2s both">

            <!-- Prix -->
            <div class="bg-white rounded-2xl shadow-card p-6">
              <p class="text-xs font-bold text-muted uppercase tracking-wide mb-1">
                Prix {{ b.transaction === 'location' ? 'mensuel' : 'de vente' }}
              </p>
              <p class="text-3xl font-extrabold text-primary">
                {{ b.prix | number:'1.0-0' }} <span class="text-base">FCFA</span>
              </p>
              @if (b.negociable) {
                <span class="inline-block mt-2 px-3 py-1 rounded-full bg-success/10
                             text-success text-xs font-bold">Prix négociable</span>
              }
              <div class="mt-4 pt-4 border-t border-surface flex justify-between text-sm">
                <span class="text-muted">Offre</span>
                <span class="font-bold text-ink">
                  {{ b.transaction === 'vente' ? 'À vendre' : 'À louer' }}
                </span>
              </div>
              <div class="mt-2 flex justify-between text-sm">
                <span class="text-muted">Type</span>
                <span class="font-bold text-ink capitalize">{{ b.type }}</span>
              </div>
            </div>

            <!-- Demander une visite -->
            <div class="bg-white rounded-2xl shadow-card p-6">
              <h2 class="font-bold text-ink mb-3 flex items-center gap-1.5">
                <lucide-icon [img]="ic.CalendarPlus" [size]="16" /> Demander une visite
              </h2>
              @if (auth.role() === 'client') {
                <label class="lbl">Date et heure souhaitées</label>
                <input type="datetime-local" [(ngModel)]="dateVisite" [min]="dateMin"
                       class="inp mb-3" />
                <button (click)="envoyerDemandeVisite()"
                        [disabled]="!dateVisite || envoiEnCours()"
                        class="w-full py-2.5 rounded-xl bg-primary text-white text-sm font-bold
                               hover:bg-primary-dark transition-colors disabled:opacity-50">
                  {{ envoiEnCours() ? 'Envoi…' : 'Demander une visite' }}
                </button>
              } @else if (auth.isLoggedIn()) {
                <p class="text-sm text-muted">
                  Seuls les comptes client peuvent demander une visite.
                </p>
              } @else {
                <p class="text-sm text-muted mb-3">
                  Connectez-vous pour demander une visite.
                </p>
                <a routerLink="/login"
                   class="block text-center py-2.5 rounded-xl bg-primary text-white
                          text-sm font-bold hover:bg-primary-dark transition-colors">
                  Se connecter
                </a>
              }
            </div>

            <!-- Localisation -->
            @if (b.latitude && b.longitude) {
              <div class="bg-white rounded-2xl shadow-card p-6">
                <h2 class="font-bold text-ink mb-3 flex items-center gap-1.5">
                  <lucide-icon [img]="ic.MapPin" [size]="16" /> Localisation
                </h2>
                <div class="h-64 rounded-xl overflow-hidden">
                  <ui-properties-map [marqueurs]="[{
                    titre: b.titre, prix: b.prix, image: imagePrincipale(),
                    lat: b.latitude, lng: b.longitude
                  }]" />
                </div>
              </div>
            }
          </div>
        </div>
      </div>
    } @else {
      <p class="text-muted p-8">Chargement du bien…</p>
    }
  `,
  styles: [`
    .lbl {
      display: block;
      font-size: 11px;
      font-weight: 700;
      color: var(--color-muted);
      text-transform: uppercase;
      letter-spacing: .05em;
      margin-bottom: 6px;
    }
    .inp {
      width: 100%;
      box-sizing: border-box;
      padding: 10px 14px;
      border-radius: 12px;
      border: 1px solid #e2e8f0;
      background: var(--color-surface);
      font-size: 14px;
      color: var(--color-ink);
      outline: none;
    }
    @keyframes apparaitre {
      from { opacity: 0; transform: translateY(10px); }
      to { opacity: 1; transform: translateY(0); }
    }
  `],
})
export class BienDetailComponent implements OnInit {
  private service = inject(PublicService);
  private clientService = inject(ClientService);
  private route = inject(ActivatedRoute);
  private router = inject(Router);
  private toastr = inject(ToastrService);
  readonly auth = inject(AuthService);

  readonly ic = { ArrowLeft, MapPin, Eye, Heart,
    BedDouble, Bath, Ruler, Building, Car, CalendarDays, Check, CalendarPlus };

  readonly bien = signal<PropertyDetail | null>(null);
  readonly imageActive = signal(0);
  readonly estFavori = signal(false);
  readonly envoiEnCours = signal(false);

  dateVisite = '';
  readonly dateMin = new Date().toISOString().slice(0, 16);

  readonly imagePrincipale = computed(() => {
    const b = this.bien();
    if (!b) return '';
    return b.images[this.imageActive()]?.chemin ?? b.image ?? '';
  });

  readonly caracteristiques = computed(() => {
    const b = this.bien();
    if (!b) return [];
    const liste = [
      { icone: Ruler,        valeur: b.surface ? b.surface + ' m²' : null, label: 'Superficie' },
      { icone: BedDouble,    valeur: b.chambres, label: 'Chambres' },
      { icone: Bath,         valeur: b.salles_bain, label: 'Salles de bain' },
      { icone: Building,     valeur: b.etages, label: 'Étages' },
      { icone: Car,          valeur: b.parkings, label: 'Parkings' },
      { icone: CalendarDays, valeur: b.annee, label: 'Année' },
    ];
    return liste.filter(c => c.valeur !== null && c.valeur !== undefined)
      .map(c => ({ ...c, valeur: String(c.valeur) }));
  });

  ngOnInit(): void {
    const id = Number(this.route.snapshot.paramMap.get('id'));
    if (!id) return;

    this.service.property(id).subscribe(b => this.bien.set(b));

    if (this.auth.role() === 'client') {
      this.clientService.favorisIds().subscribe(ids => this.estFavori.set(ids.includes(id)));
    }
  }

  basculerFavori(): void {
    const b = this.bien();
    if (!b) return;

    if (!this.auth.isLoggedIn()) {
      this.router.navigate(['/login']);
      return;
    }
    if (this.auth.role() !== 'client') {
      this.toastr.info('Seuls les comptes client peuvent gérer des favoris.');
      return;
    }

    this.clientService.toggleFavori(b.id).subscribe({
      next: (res) => {
        this.estFavori.set(res.favori);
        this.toastr.success(res.favori ? 'Ajouté aux favoris.' : 'Retiré des favoris.');
      },
      error: () => this.toastr.error('Action impossible.'),
    });
  }

  envoyerDemandeVisite(): void {
    const b = this.bien();
    if (!b || !this.dateVisite) return;

    this.envoiEnCours.set(true);
    this.clientService.demanderVisite({ property_id: b.id, date_heure: this.dateVisite }).subscribe({
      next: () => {
        this.toastr.success('Demande de visite envoyée !');
        this.dateVisite = '';
        this.envoiEnCours.set(false);
      },
      error: () => {
        this.toastr.error("Impossible d'envoyer la demande.");
        this.envoiEnCours.set(false);
      },
    });
  }
}
