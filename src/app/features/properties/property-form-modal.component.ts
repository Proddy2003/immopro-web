import { Component, inject, output, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ToastrService } from 'ngx-toastr';
import { PropertyService } from './property.service';
import { LocationPickerComponent } from '../../shared/ui/location-picker.component';
import { LucideAngularModule, X, ImagePlus, MapPin } from 'lucide-angular';

@Component({
  selector: 'app-property-form-modal',
  standalone: true,
  imports: [FormsModule, LocationPickerComponent, LucideAngularModule],
  template: `
    <div
      class="fixed inset-0 z-50 bg-primary-dark/40 backdrop-blur-sm
                grid place-items-center p-4 overflow-y-auto"
      (click)="fermer.emit()"
    >
      <div
        class="w-full max-w-3xl bg-white rounded-3xl shadow-card-hover p-7 my-8
                  animate-[monter_.3s_ease]"
        (click)="$event.stopPropagation()"
      >
        <!-- En-tête -->
        <div class="flex items-center justify-between mb-6">
          <h2 class="text-xl font-extrabold text-ink">Ajouter un bien</h2>
          <button
            (click)="fermer.emit()"
            class="p-2 rounded-lg hover:bg-primary-soft transition-colors"
          >
            <lucide-icon [img]="ic.X" [size]="20" />
          </button>
        </div>

        <div class="grid md:grid-cols-2 gap-5">
          <!-- ===== Colonne gauche : les champs ===== -->
          <div class="flex flex-col gap-4">
            <div>
              <label class="lbl">Titre *</label>
              <input [(ngModel)]="f.titre" placeholder="Ex : Villa moderne Almadies" class="inp" />
            </div>

            <div class="grid grid-cols-2 gap-3">
              <div>
                <label class="lbl">Type *</label>
                <select [(ngModel)]="f.type" class="inp">
                  <option value="villa">Villa</option>
                  <option value="appartement">Appartement</option>
                  <option value="studio">Studio</option>
                  <option value="terrain">Terrain</option>
                  <option value="local">Local</option>
                </select>
              </div>
              <div>
                <label class="lbl">Transaction *</label>
                <select [(ngModel)]="f.transaction" class="inp">
                  <option value="vente">Vente</option>
                  <option value="location">Location</option>
                </select>
              </div>
            </div>

            <div>
              <label class="lbl">
                Prix (FCFA{{ f.transaction === 'location' ? ' / mois' : '' }}) *
              </label>
              <input type="number" [(ngModel)]="f.prix" min="1" step="10000" class="inp" />
            </div>

            <div>
              <label class="lbl">Quartier *</label>
              <input [(ngModel)]="f.quartier" placeholder="Ex : Almadies" class="inp" />
            </div>

            <div class="grid grid-cols-2 gap-3">
              <div>
                <label class="lbl">Pièces</label>
                <input type="number" [(ngModel)]="f.pieces" min="0" class="inp" />
              </div>
              <div>
                <label class="lbl">Surface (m²)</label>
                <input type="number" [(ngModel)]="f.surface" min="1" class="inp" />
              </div>
            </div>

            <div>
              <label class="lbl">Description</label>
              <textarea
                [(ngModel)]="f.description"
                rows="3"
                class="inp resize-none"
                placeholder="Décrivez le bien…"
              ></textarea>
            </div>

            <div>
              <label class="lbl">Statut *</label>
              <select [(ngModel)]="f.statut" class="inp">
                <option value="publie">Publier immédiatement</option>
                <option value="en_attente">Enregistrer en attente</option>
              </select>
            </div>
          </div>

          <!-- ===== Colonne droite : photo + carte ===== -->
          <div class="flex flex-col gap-4">
            <!-- Photo -->
            <div>
              <label class="lbl">Photo principale</label>
              <label
                class="block border-2 border-dashed border-slate-200 rounded-2xl
                            overflow-hidden cursor-pointer hover:border-primary transition-colors"
              >
                @if (apercu()) {
                  <img [src]="apercu()" alt="Aperçu" class="w-full h-40 object-cover" />
                } @else {
                  <div class="h-40 grid place-items-center text-muted">
                    <div class="text-center">
                      <lucide-icon [img]="ic.ImagePlus" [size]="28" class="mx-auto mb-1" />
                      <p class="text-xs font-semibold">Cliquez pour choisir une image</p>
                    </div>
                  </div>
                }
                <input
                  type="file"
                  accept="image/*"
                  class="hidden"
                  (change)="choisirImage($event)"
                />
              </label>
            </div>

            <!-- Position sur la carte -->
            <div class="flex-1 flex flex-col">
              <label class="lbl flex items-center gap-1.5">
                <lucide-icon [img]="ic.MapPin" [size]="14" />
                Position — cliquez sur la carte
              </label>
              <div class="flex-1 min-h-48 rounded-2xl overflow-hidden border border-slate-200">
                <ui-location-picker
                  (positionChoisie)="f.latitude = $event.lat; f.longitude = $event.lng"
                />
              </div>
              @if (f.latitude) {
                <p class="text-xs text-success font-semibold mt-1.5">
                  📍 {{ f.latitude?.toFixed(4) }}, {{ f.longitude?.toFixed(4) }}
                </p>
              } @else {
                <p class="text-xs text-muted mt-1.5">Aucune position choisie (facultatif)</p>
              }
            </div>
          </div>
        </div>

        <!-- Actions -->
        <div class="flex justify-end gap-3 mt-7">
          <button
            (click)="fermer.emit()"
            class="px-5 py-2.5 rounded-xl border border-slate-200 text-sm font-semibold
                         text-muted hover:border-ink hover:text-ink transition-colors"
          >
            Annuler
          </button>
          <button
            (click)="enregistrer()"
            [disabled]="envoi() || !valide()"
            class="px-5 py-2.5 rounded-xl bg-primary text-white text-sm font-bold
                         shadow-card hover:bg-primary-dark transition-all
                         disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {{ envoi() ? 'Enregistrement…' : 'Enregistrer le bien' }}
          </button>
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
        background: #fff;
      }
      :host-context(.dark) .inp {
        border-color: #334155;
      }
      :host-context(.dark) .inp:focus {
        background: #1e293b;
      }
      @keyframes monter {
        from {
          opacity: 0;
          transform: translateY(16px);
        }
        to {
          opacity: 1;
          transform: translateY(0);
        }
      }
    `,
  ],
})
export class PropertyFormModalComponent {
  private service = inject(PropertyService);
  private toastr = inject(ToastrService);

  readonly fermer = output<void>();
  readonly cree = output<void>();

  readonly ic = { X, ImagePlus, MapPin };
  readonly envoi = signal(false);
  readonly apercu = signal<string | null>(null);

  private fichier: File | null = null;

  f: {
    titre: string;
    type: string;
    transaction: string;
    prix: number | null;
    quartier: string;
    pieces: number | null;
    surface: number | null;
    description: string;
    statut: string;
    latitude: number | null;
    longitude: number | null;
  } = {
    titre: '',
    type: 'appartement',
    transaction: 'location',
    prix: null,
    quartier: '',
    pieces: null,
    surface: null,
    description: '',
    statut: 'publie',
    latitude: null,
    longitude: null,
  };

  valide(): boolean {
    return !!(this.f.titre.trim() && this.f.quartier.trim() && this.f.prix && this.f.prix > 0);
  }

  choisirImage(e: Event): void {
    const fichier = (e.target as HTMLInputElement).files?.[0];
    if (!fichier) return;
    this.fichier = fichier;
    const lecteur = new FileReader();
    lecteur.onload = () => this.apercu.set(lecteur.result as string);
    lecteur.readAsDataURL(fichier);
  }

  enregistrer(): void {
    if (!this.valide()) return;
    this.envoi.set(true);

    const fd = new FormData();
    fd.append('titre', this.f.titre);
    fd.append('type', this.f.type);
    fd.append('transaction', this.f.transaction);
    fd.append('prix', String(this.f.prix));
    fd.append('quartier', this.f.quartier);
    fd.append('statut', this.f.statut);
    if (this.f.description) fd.append('description', this.f.description);
    if (this.f.pieces !== null) fd.append('pieces', String(this.f.pieces));
    if (this.f.surface !== null) fd.append('surface', String(this.f.surface));
    if (this.f.latitude !== null) fd.append('latitude', String(this.f.latitude));
    if (this.f.longitude !== null) fd.append('longitude', String(this.f.longitude));
    if (this.fichier) fd.append('image', this.fichier);

    this.service.creer(fd).subscribe({
      next: () => {
        this.toastr.success('Le bien a été enregistré avec succès ! 🏠');
        this.cree.emit();
      },
      error: () => {
        this.toastr.error("Impossible d'enregistrer le bien. Vérifiez les champs.");
        this.envoi.set(false);
      },
    });
  }
}
