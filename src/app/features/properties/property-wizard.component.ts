import { Component, OnInit, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { ToastrService } from 'ngx-toastr';
import { PropertyService } from './property.service';
import { LocationPickerComponent } from '../../shared/ui/location-picker.component';
import {
  LucideAngularModule,
  Check,
  ChevronLeft,
  ChevronRight,
  ImagePlus,
  MapPin,
  X,
  Lightbulb,
} from 'lucide-angular';

const EQUIPEMENTS = [
  'Piscine',
  'Jardin',
  'Climatisation',
  'Chauffe-eau',
  'Sécurité 24/7',
  'Salle de sport',
  'Ascenseur',
  'Terrasse',
  'Balcon',
  'Garage',
];

@Component({
  selector: 'app-property-wizard',
  standalone: true,
  imports: [FormsModule, LocationPickerComponent, LucideAngularModule],
  template: `
    <h1 class="text-2xl font-extrabold text-ink mb-5">
      {{ idEdition() ? 'Modifier le bien' : 'Ajouter un nouveau bien' }}
    </h1>

    <!-- ===== Barre d'étapes ===== -->
    <div
      class="bg-white rounded-2xl shadow-card px-6 py-4 mb-5
                flex items-center gap-2 overflow-x-auto"
    >
      @for (e of etapes; track e; let i = $index) {
        <div class="flex items-center gap-2 shrink-0">
          <span
            class="w-7 h-7 rounded-full grid place-items-center text-xs font-bold
                       transition-colors"
            [class]="
              etape() >= i
                ? 'bg-primary text-white'
                : 'bg-surface text-muted border border-slate-200'
            "
          >
            @if (etape() > i) {
              <lucide-icon [img]="ic.Check" [size]="14" />
            } @else {
              {{ i + 1 }}
            }
          </span>
          <span class="text-sm font-semibold" [class]="etape() >= i ? 'text-ink' : 'text-muted'">{{
            e
          }}</span>
          @if (i < etapes.length - 1) {
            <span class="w-8 h-px bg-slate-200 mx-1"></span>
          }
        </div>
      }
    </div>

    <!-- ============ ÉTAPE 1 : Informations générales ============ -->
    @if (etape() === 0) {
      <div class="grid lg:grid-cols-5 gap-4">
        <div class="lg:col-span-3 bg-white rounded-2xl shadow-card p-6">
          <h2 class="font-bold text-ink">Informations générales</h2>
          <p class="text-xs text-muted mb-5">Renseignez les informations de base de votre bien</p>

          <label class="lbl">Titre du bien *</label>
          <input
            [(ngModel)]="f.titre"
            placeholder="Ex : Villa moderne avec piscine à Almadies"
            class="inp mb-4"
          />

          <div class="grid sm:grid-cols-2 gap-3 mb-4">
            <div>
              <label class="lbl">Type de bien *</label>
              <select [(ngModel)]="f.type" class="inp">
                <option value="">Sélectionnez un type</option>
                <option value="villa">Villa</option>
                <option value="appartement">Appartement</option>
                <option value="studio">Studio</option>
                <option value="terrain">Terrain</option>
                <option value="local">Local commercial</option>
              </select>
            </div>
            <div>
              <label class="lbl">Quartier *</label>
              <input [(ngModel)]="f.quartier" placeholder="Ex : Almadies" class="inp" />
            </div>
          </div>

          <label class="lbl">Type d'offre *</label>
          <div class="flex gap-2 mb-4">
            <button
              (click)="f.transaction = 'vente'"
              class="px-5 py-2 rounded-full text-sm font-semibold border transition-colors"
              [class]="
                f.transaction === 'vente'
                  ? 'bg-primary text-white border-primary'
                  : 'border-slate-200 text-muted hover:border-primary'
              "
            >
              À vendre
            </button>
            <button
              (click)="f.transaction = 'location'"
              class="px-5 py-2 rounded-full text-sm font-semibold border transition-colors"
              [class]="
                f.transaction === 'location'
                  ? 'bg-primary text-white border-primary'
                  : 'border-slate-200 text-muted hover:border-primary'
              "
            >
              À louer
            </button>
          </div>

          <div class="grid sm:grid-cols-2 gap-3 items-end">
            <div>
              <label class="lbl">
                Prix (FCFA{{ f.transaction === 'location' ? ' / mois' : '' }}) *
              </label>
              <input
                type="number"
                [(ngModel)]="f.prix"
                min="1"
                step="10000"
                placeholder="Ex : 150 000 000"
                class="inp"
              />
            </div>
            <label class="flex items-center gap-2 pb-2.5 cursor-pointer">
              <input type="checkbox" [(ngModel)]="f.negociable" class="w-4 h-4 accent-[#2563EB]" />
              <span class="text-sm font-semibold text-ink">Prix négociable</span>
            </label>
          </div>
        </div>

        <!-- Photos -->
        <div class="lg:col-span-2 bg-white rounded-2xl shadow-card p-6">
          <h2 class="font-bold text-ink">Galerie photos</h2>
          <p class="text-xs text-muted mb-4">La première photo sera la photo principale</p>

          @if (imagesExistantes().length) {
            <p class="text-xs font-semibold text-muted mb-2">Photos actuelles</p>
            <div class="grid grid-cols-3 gap-2 mb-3">
              @for (img of imagesExistantes(); track img) {
                <img [src]="img" class="w-full h-20 object-cover rounded-xl" />
              }
            </div>
          }

          <label
            class="block border-2 border-dashed border-slate-200 rounded-2xl
                        cursor-pointer hover:border-primary transition-colors p-6
                        text-center text-muted mb-4"
          >
            <lucide-icon [img]="ic.ImagePlus" [size]="30" class="mx-auto mb-2" />
            <p class="text-sm font-semibold">
              {{
                imagesExistantes().length
                  ? "Ajouter d'autres photos"
                  : 'Glissez-déposez ou cliquez pour choisir'
              }}
            </p>
            <p class="text-xs mt-1">JPG, PNG, WEBP — 5 Mo max, 8 photos max</p>
            <input
              type="file"
              accept="image/*"
              multiple
              class="hidden"
              (change)="ajouterImages($event)"
            />
          </label>

          @if (apercus().length) {
            <div class="grid grid-cols-3 gap-2">
              @for (a of apercus(); track $index; let i = $index) {
                <div class="relative group rounded-xl overflow-hidden">
                  <img [src]="a" class="w-full h-20 object-cover" />
                  @if (i === 0 && !imagesExistantes().length) {
                    <span
                      class="absolute bottom-1 left-1 text-[9px] font-bold bg-primary
                                 text-white px-1.5 py-0.5 rounded-full"
                      >Principale</span
                    >
                  }
                  <button
                    (click)="retirerImage(i)"
                    class="absolute top-1 right-1 w-5 h-5 rounded-full bg-black/60
                                 text-white grid place-items-center opacity-0
                                 group-hover:opacity-100 transition-opacity"
                  >
                    <lucide-icon [img]="ic.X" [size]="12" />
                  </button>
                </div>
              }
            </div>
          }

          <div class="flex items-start gap-2 mt-4 bg-primary-soft rounded-xl p-3">
            <lucide-icon [img]="ic.Lightbulb" [size]="16" class="text-primary shrink-0 mt-0.5" />
            <p class="text-xs text-ink">
              <strong>Conseil :</strong> utilisez des images de haute qualité et bien éclairées pour
              attirer plus d'acheteurs.
            </p>
          </div>
        </div>
      </div>
    }

    <!-- ============ ÉTAPE 2 : Caractéristiques ============ -->
    @if (etape() === 1) {
      <div class="bg-white rounded-2xl shadow-card p-6">
        <h2 class="font-bold text-ink">Caractéristiques du bien</h2>
        <p class="text-xs text-muted mb-5">Décrivez les caractéristiques principales</p>

        <div class="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          <div>
            <label class="lbl">Superficie (m²) *</label>
            <input type="number" [(ngModel)]="f.surface" min="1" class="inp" />
          </div>
          <div>
            <label class="lbl">Chambres</label>
            <input type="number" [(ngModel)]="f.chambres" min="0" class="inp" />
          </div>
          <div>
            <label class="lbl">Salles de bain</label>
            <input type="number" [(ngModel)]="f.salles_bain" min="0" class="inp" />
          </div>
          <div>
            <label class="lbl">Étages</label>
            <input type="number" [(ngModel)]="f.etages" min="0" class="inp" />
          </div>
          <div>
            <label class="lbl">Places de parking</label>
            <input type="number" [(ngModel)]="f.parkings" min="0" class="inp" />
          </div>
          <div>
            <label class="lbl">Année de construction</label>
            <input type="number" [(ngModel)]="f.annee" min="1900" [max]="anneeMax" class="inp" />
          </div>
          <div>
            <label class="lbl">État du bien</label>
            <select [(ngModel)]="f.etat" class="inp">
              <option value="">Sélectionnez</option>
              <option value="neuf">Neuf</option>
              <option value="bon">Bon état</option>
              <option value="a_renover">À rénover</option>
            </select>
          </div>
          <div>
            <label class="lbl">Meublé</label>
            <select [(ngModel)]="f.meuble" class="inp">
              <option [ngValue]="false">Non</option>
              <option [ngValue]="true">Oui</option>
            </select>
          </div>
        </div>
      </div>
    }

    <!-- ============ ÉTAPE 3 : Détails + localisation ============ -->
    @if (etape() === 2) {
      <div class="grid lg:grid-cols-2 gap-4">
        <div class="bg-white rounded-2xl shadow-card p-6">
          <h2 class="font-bold text-ink">Détails supplémentaires</h2>
          <p class="text-xs text-muted mb-4">Description et équipements</p>

          <label class="lbl">Description détaillée *</label>
          <textarea
            [(ngModel)]="f.description"
            rows="6"
            class="inp resize-none mb-5"
            placeholder="Décrivez votre bien en détail : les atouts, le quartier, les commodités à proximité…"
          ></textarea>

          <label class="lbl">Équipements et commodités</label>
          <div class="flex flex-wrap gap-2">
            @for (eq of equipements; track eq) {
              <button
                (click)="basculerEquipement(eq)"
                class="px-3.5 py-1.5 rounded-full text-xs font-semibold border transition-colors"
                [class]="
                  f.equipements.includes(eq)
                    ? 'bg-primary text-white border-primary'
                    : 'border-slate-200 text-muted hover:border-primary'
                "
              >
                {{ eq }}
              </button>
            }
          </div>
        </div>

        <div class="bg-white rounded-2xl shadow-card p-6 flex flex-col">
          <h2 class="font-bold text-ink flex items-center gap-1.5">
            <lucide-icon [img]="ic.MapPin" [size]="16" /> Localisation sur la carte
          </h2>
          <p class="text-xs text-muted mb-3">Cliquez sur la carte pour placer le marqueur</p>

          <div class="flex-1 min-h-72 rounded-2xl overflow-hidden border border-slate-200">
            <ui-location-picker
              (positionChoisie)="f.latitude = $event.lat; f.longitude = $event.lng"
            />
          </div>

          <div class="grid grid-cols-2 gap-3 mt-3">
            <div>
              <label class="lbl">Latitude</label>
              <input [value]="f.latitude?.toFixed(5) ?? ''" readonly class="inp bg-surface" />
            </div>
            <div>
              <label class="lbl">Longitude</label>
              <input [value]="f.longitude?.toFixed(5) ?? ''" readonly class="inp bg-surface" />
            </div>
          </div>
        </div>
      </div>
    }

    <!-- ============ ÉTAPE 4 : Aperçu et publication ============ -->
    @if (etape() === 3) {
      <div class="grid lg:grid-cols-2 gap-4">
        <div class="bg-white rounded-2xl shadow-card p-6">
          <h2 class="font-bold text-ink mb-4">Récapitulatif</h2>
          <dl class="text-sm flex flex-col gap-2.5">
            <div class="flex justify-between">
              <dt class="text-muted">Titre</dt>
              <dd class="font-semibold text-ink">{{ f.titre || '—' }}</dd>
            </div>
            <div class="flex justify-between">
              <dt class="text-muted">Type / Offre</dt>
              <dd class="font-semibold text-ink capitalize">
                {{ f.type || '—' }} · {{ f.transaction === 'vente' ? 'À vendre' : 'À louer' }}
              </dd>
            </div>
            <div class="flex justify-between">
              <dt class="text-muted">Prix</dt>
              <dd class="font-extrabold text-primary">
                {{ f.prix ? formatFCFA(f.prix) : '—' }}
                {{ f.negociable ? '(négociable)' : '' }}
              </dd>
            </div>
            <div class="flex justify-between">
              <dt class="text-muted">Quartier</dt>
              <dd class="font-semibold text-ink">{{ f.quartier || '—' }}</dd>
            </div>
            <div class="flex justify-between">
              <dt class="text-muted">Surface / Chambres</dt>
              <dd class="font-semibold text-ink">
                {{ f.surface ?? '—' }} m² · {{ f.chambres ?? '—' }} ch.
              </dd>
            </div>
            <div class="flex justify-between">
              <dt class="text-muted">Équipements</dt>
              <dd class="font-semibold text-ink text-right max-w-52">
                {{ f.equipements.length ? f.equipements.join(', ') : '—' }}
              </dd>
            </div>
            <div class="flex justify-between">
              <dt class="text-muted">Position GPS</dt>
              <dd class="font-semibold text-ink">
                {{ f.latitude ? '📍 définie' : 'non définie' }}
              </dd>
            </div>
            <div class="flex justify-between">
              <dt class="text-muted">Nouvelles photos</dt>
              <dd class="font-semibold text-ink">{{ fichiers.length }}</dd>
            </div>
          </dl>
        </div>

        <div class="bg-white rounded-2xl shadow-card p-6">
          <h2 class="font-bold text-ink mb-4">Publication</h2>
          @if (apercus().length) {
            <img [src]="apercus()[0]" class="w-full h-44 object-cover rounded-2xl mb-4" />
          } @else if (imagesExistantes().length) {
            <img [src]="imagesExistantes()[0]" class="w-full h-44 object-cover rounded-2xl mb-4" />
          }
          <label class="lbl">Statut de publication</label>
          <select [(ngModel)]="f.statut" class="inp mb-5">
            <option value="publie">Publier immédiatement</option>
            <option value="en_attente">Enregistrer en attente de validation</option>
          </select>
          <button
            (click)="enregistrer()"
            [disabled]="envoi()"
            class="w-full py-3 rounded-xl bg-primary text-white font-bold text-sm
                         shadow-card hover:bg-primary-dark transition-all
                         disabled:opacity-50 disabled:cursor-wait"
          >
            {{
              envoi()
                ? 'Enregistrement…'
                : idEdition()
                  ? '✓ Mettre à jour le bien'
                  : '✓ Enregistrer le bien'
            }}
          </button>
        </div>
      </div>
    }

    <!-- ===== Navigation ===== -->
    <div class="flex justify-between mt-5 mb-8">
      <button
        (click)="etape() === 0 ? annuler() : etape.set(etape() - 1)"
        class="flex items-center gap-1.5 px-5 py-2.5 rounded-xl border border-slate-200
                     text-sm font-semibold text-muted hover:border-ink hover:text-ink
                     transition-colors"
      >
        <lucide-icon [img]="ic.ChevronLeft" [size]="16" />
        {{ etape() === 0 ? 'Annuler' : 'Précédent' }}
      </button>
      @if (etape() < 3) {
        <button
          (click)="suivant()"
          [disabled]="!etapeValide()"
          class="flex items-center gap-1.5 px-5 py-2.5 rounded-xl bg-primary text-white
                       text-sm font-bold shadow-card hover:bg-primary-dark transition-all
                       disabled:opacity-50 disabled:cursor-not-allowed"
        >
          Suivant <lucide-icon [img]="ic.ChevronRight" [size]="16" />
        </button>
      }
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
        padding: 10px 14px;
        border-radius: 12px;
        border: 1px solid #e2e8f0;
        background: var(--color-surface);
        font-size: 14px;
        color: var(--color-ink);
        outline: none;
      }
      .inp:focus {
        box-shadow: 0 0 0 2px var(--color-primary);
      }
      :host-context(.dark) .inp {
        border-color: #334155;
      }
    `,
  ],
})
export class PropertyWizardComponent implements OnInit {
  private service = inject(PropertyService);
  private toastr = inject(ToastrService);
  private router = inject(Router);
  private route = inject(ActivatedRoute);

  readonly ic = { Check, ChevronLeft, ChevronRight, ImagePlus, MapPin, X, Lightbulb };
  readonly etapes = [
    'Informations générales',
    'Caractéristiques',
    'Détails supplémentaires',
    'Aperçu et publication',
  ];
  readonly equipements = EQUIPEMENTS;
  readonly anneeMax = new Date().getFullYear();

  readonly etape = signal(0);
  readonly envoi = signal(false);
  readonly apercus = signal<string[]>([]);
  readonly idEdition = signal<number | null>(null);
  readonly imagesExistantes = signal<string[]>([]);
  fichiers: File[] = [];

  f = {
    titre: '',
    type: '',
    transaction: 'vente' as string,
    prix: null as number | null,
    negociable: false,
    quartier: '',
    surface: null as number | null,
    chambres: null as number | null,
    salles_bain: null as number | null,
    etages: null as number | null,
    parkings: null as number | null,
    annee: null as number | null,
    etat: '',
    meuble: false,
    description: '',
    equipements: [] as string[],
    latitude: null as number | null,
    longitude: null as number | null,
    statut: 'publie',
  };

  ngOnInit(): void {
    const id = this.route.snapshot.paramMap.get('id');
    if (!id) return;

    this.idEdition.set(+id);
    this.service.obtenir(+id).subscribe((p) => {
      this.f = {
        titre: p.titre,
        type: p.type,
        transaction: p.transaction,
        prix: p.prix,
        negociable: p.negociable,
        quartier: p.quartier,
        surface: p.surface,
        chambres: p.chambres,
        salles_bain: p.salles_bain,
        etages: p.etages,
        parkings: p.parkings,
        annee: p.annee,
        etat: p.etat ?? '',
        meuble: p.meuble,
        description: p.description ?? '',
        equipements: p.equipements ?? [],
        latitude: p.latitude,
        longitude: p.longitude,
        statut: p.statut,
      };
      this.imagesExistantes.set(p.images.map((i) => i.chemin));
    });
  }

  /* ---- Validation par étape ---- */
  etapeValide(): boolean {
    switch (this.etape()) {
      case 0:
        return !!(
          this.f.titre.trim() &&
          this.f.type &&
          this.f.quartier.trim() &&
          this.f.prix &&
          this.f.prix > 0
        );
      case 1:
        return !!(this.f.surface && this.f.surface > 0);
      case 2:
        return !!this.f.description.trim();
      default:
        return true;
    }
  }

  suivant(): void {
    if (this.etapeValide()) this.etape.set(this.etape() + 1);
  }

  annuler(): void {
    this.router.navigate(['/admin/biens']);
  }

  /* ---- Photos ---- */
  ajouterImages(e: Event): void {
    const nouveaux = Array.from((e.target as HTMLInputElement).files ?? []);
    for (const fichier of nouveaux) {
      if (this.fichiers.length >= 8) break;
      this.fichiers.push(fichier);
      const lecteur = new FileReader();
      lecteur.onload = () => this.apercus.update((a) => [...a, lecteur.result as string]);
      lecteur.readAsDataURL(fichier);
    }
    (e.target as HTMLInputElement).value = '';
  }

  retirerImage(i: number): void {
    this.fichiers.splice(i, 1);
    this.apercus.update((a) => a.filter((_, idx) => idx !== i));
  }

  /* ---- Équipements ---- */
  basculerEquipement(eq: string): void {
    this.f.equipements = this.f.equipements.includes(eq)
      ? this.f.equipements.filter((e) => e !== eq)
      : [...this.f.equipements, eq];
  }

  formatFCFA(v: number): string {
    return new Intl.NumberFormat('fr-FR').format(v) + ' FCFA';
  }

  /* ---- Envoi ---- */
  enregistrer(): void {
    this.envoi.set(true);
    const fd = new FormData();

    fd.append('titre', this.f.titre);
    fd.append('type', this.f.type);
    fd.append('transaction', this.f.transaction);
    fd.append('prix', String(this.f.prix));
    fd.append('quartier', this.f.quartier);
    fd.append('statut', this.f.statut);
    fd.append('negociable', this.f.negociable ? '1' : '0');
    fd.append('meuble', this.f.meuble ? '1' : '0');
    if (this.f.description) fd.append('description', this.f.description);
    if (this.f.surface !== null) fd.append('surface', String(this.f.surface));
    if (this.f.chambres !== null) fd.append('chambres', String(this.f.chambres));
    if (this.f.salles_bain !== null) fd.append('salles_bain', String(this.f.salles_bain));
    if (this.f.etages !== null) fd.append('etages', String(this.f.etages));
    if (this.f.parkings !== null) fd.append('parkings', String(this.f.parkings));
    if (this.f.annee !== null) fd.append('annee', String(this.f.annee));
    if (this.f.etat) fd.append('etat', this.f.etat);
    if (this.f.latitude !== null) fd.append('latitude', String(this.f.latitude));
    if (this.f.longitude !== null) fd.append('longitude', String(this.f.longitude));
    this.f.equipements.forEach((eq) => fd.append('equipements[]', eq));
    this.fichiers.forEach((fichier) => fd.append('images[]', fichier));

    const requete = this.idEdition()
      ? this.service.modifier(this.idEdition()!, fd)
      : this.service.creer(fd);

    requete.subscribe({
      next: () => {
        this.toastr.success(
          this.idEdition()
            ? 'Le bien a été mis à jour ! ✏️'
            : 'Le bien a été enregistré avec succès ! 🏠',
        );
        this.router.navigate(['/admin/biens']);
      },
      error: (err) => {
        const messages = err?.error?.errors
          ? Object.values(err.error.errors).flat().join(' ')
          : (err?.error?.message ?? "Impossible d'enregistrer le bien.");
        this.toastr.error(messages as string);
        this.envoi.set(false);
      },
    });
  }
}
