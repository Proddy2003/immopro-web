import { Component, OnInit, inject, signal } from '@angular/core';
import { DatePipe } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { ToastrService } from 'ngx-toastr';
import { VisitService, Visite } from './visit.service';
import { PropertyService, Property } from '../properties/property.service';
import { UserService, Utilisateur } from '../users/user.service';
import { Pagine } from '../properties/property.service';
import {
  LucideAngularModule,
  Search,
  ChevronLeft,
  ChevronRight,
  Plus,
  Calendar,
  Clock,
  MapPin,
  Check,
  X,
  CircleCheck,
  Trash2,
  CalendarClock,
  FileText,
} from 'lucide-angular';

const STATUTS: Record<string, { label: string; classe: string }> = {
  demandee: { label: 'Demandée', classe: 'bg-warning/10 text-warning' },
  confirmee: { label: 'Confirmée', classe: 'bg-primary-soft text-primary' },
  effectuee: { label: 'Effectuée', classe: 'bg-success/10 text-success' },
  annulee: { label: 'Annulée', classe: 'bg-danger/10 text-danger' },
};

@Component({
  selector: 'app-visits-page',
  standalone: true,
  imports: [DatePipe, FormsModule, LucideAngularModule],
  template: `
    <!-- ---- En-tête ---- -->
    <header class="mb-6 flex items-end justify-between flex-wrap gap-3">
      <div>
        <h1 class="text-2xl font-extrabold text-ink">Visites</h1>
        <p class="text-sm text-muted mt-0.5">Planification et suivi des visites</p>
      </div>
      <button
        (click)="ouvrirPlanif()"
        class="flex items-center gap-2 px-4 py-2 rounded-full bg-primary text-white
                     text-sm font-semibold shadow-card hover:bg-primary-dark transition-colors"
      >
        <lucide-icon [img]="ic.Plus" [size]="16" /> Planifier une visite
      </button>
    </header>

    <!-- ---- Visites du jour ---- -->
    <section
      class="bg-white rounded-2xl shadow-card p-6 mb-5"
      style="animation: apparaitre .3s ease both"
    >
      <h2 class="font-bold text-ink flex items-center gap-2 mb-4">
        <lucide-icon [img]="ic.CalendarClock" [size]="18" class="text-primary" />
        Aujourd'hui
        <span class="text-xs font-bold bg-primary-soft text-primary px-2 py-0.5 rounded-full">
          {{ duJour().length }}
        </span>
      </h2>
      @if (duJour().length === 0) {
        <p class="text-sm text-muted py-4 text-center">Aucune visite prévue aujourd'hui.</p>
      } @else {
        <div class="grid sm:grid-cols-2 lg:grid-cols-3 gap-3">
          @for (v of duJour(); track v.id) {
            <div class="border border-surface rounded-xl p-4 flex flex-col gap-2">
              <div class="flex items-center justify-between">
                <span
                  class="text-xs font-bold px-2 py-0.5 rounded-full"
                  [class]="statutInfo(v.statut).classe"
                >
                  {{ statutInfo(v.statut).label }}
                </span>
                <span class="flex items-center gap-1 text-xs font-semibold text-muted">
                  <lucide-icon [img]="ic.Clock" [size]="12" />
                  {{ v.date_heure | date: 'HH:mm' }}
                </span>
              </div>
              <p class="text-sm font-bold text-ink truncate">{{ v.property?.titre }}</p>
              <p class="flex items-center gap-1 text-xs text-muted">
                <lucide-icon [img]="ic.MapPin" [size]="12" /> {{ v.property?.quartier }}
              </p>
              <p class="text-xs text-muted">Client : {{ v.client?.name }}</p>
            </div>
          }
        </div>
      }
    </section>

    <!-- ---- Filtre statut ---- -->
    <div class="flex flex-wrap items-center gap-2 mb-4">
      <button
        (click)="filtrer('')"
        class="px-4 py-1.5 rounded-full text-sm font-semibold border transition-colors"
        [class]="
          statutFiltre === ''
            ? 'bg-primary text-white border-primary'
            : 'border-slate-200 text-muted hover:border-primary'
        "
      >
        Toutes
      </button>
      @for (s of ['demandee', 'confirmee', 'effectuee', 'annulee']; track s) {
        <button
          (click)="filtrer(s)"
          class="px-4 py-1.5 rounded-full text-sm font-semibold border transition-colors"
          [class]="
            statutFiltre === s
              ? 'bg-primary text-white border-primary'
              : 'border-slate-200 text-muted hover:border-primary'
          "
        >
          {{ statutInfo(s).label }}
        </button>
      }
    </div>

    <!-- ---- Liste ---- -->
    @if (chargement()) {
      <p class="text-muted">Chargement…</p>
    } @else if (page(); as p) {
      <div
        class="bg-white rounded-2xl shadow-card overflow-hidden"
        style="animation: apparaitre .3s ease both"
      >
        <table class="w-full text-sm">
          <thead>
            <tr class="border-b border-surface">
              <th class="th">Bien</th>
              <th class="th hidden sm:table-cell">Client</th>
              <th class="th">Date & heure</th>
              <th class="th">Statut</th>
              <th class="th text-right">Actions</th>
            </tr>
          </thead>
          <tbody>
            @for (v of p.data; track v.id) {
              <tr
                class="border-b border-surface last:border-0 hover:bg-surface/60 transition-colors"
              >
                <td class="td">
                  <div class="flex items-center gap-3">
                    @if (v.property?.image) {
                      <img
                        [src]="v.property!.image"
                        class="w-10 h-10 rounded-lg object-cover shrink-0"
                      />
                    }
                    <div class="min-w-0">
                      <p class="font-bold text-ink truncate">{{ v.property?.titre ?? '—' }}</p>
                      <p class="text-xs text-muted">{{ v.property?.quartier }}</p>
                    </div>
                  </div>
                </td>
                <td class="td hidden sm:table-cell text-muted">{{ v.client?.name ?? '—' }}</td>
                <td class="td">
                  <p class="font-semibold text-ink">{{ v.date_heure | date: 'dd/MM/yyyy' }}</p>
                  <p class="text-xs text-muted">{{ v.date_heure | date: 'HH:mm' }}</p>
                </td>
                <td class="td">
                  <span
                    class="text-xs font-bold px-2.5 py-1 rounded-full"
                    [class]="statutInfo(v.statut).classe"
                  >
                    {{ statutInfo(v.statut).label }}
                  </span>
                </td>
                <td class="td text-right whitespace-nowrap">
                  @if (v.statut === 'demandee') {
                    <button
                      (click)="changerStatut(v, 'confirmee')"
                      title="Confirmer"
                      class="p-2 rounded-lg text-muted hover:bg-primary-soft
                                   hover:text-primary transition-colors"
                    >
                      <lucide-icon [img]="ic.Check" [size]="16" />
                    </button>
                  }
                  @if (v.statut === 'confirmee') {
                    <button
                      (click)="changerStatut(v, 'effectuee')"
                      title="Marquer effectuée"
                      class="p-2 rounded-lg text-muted hover:bg-success/10
                                   hover:text-success transition-colors"
                    >
                      <lucide-icon [img]="ic.CircleCheck" [size]="16" />
                    </button>
                  }
                  @if (v.statut === 'demandee' || v.statut === 'confirmee') {
                    <button
                      (click)="changerStatut(v, 'annulee')"
                      title="Annuler"
                      class="p-2 rounded-lg text-muted hover:bg-danger/10
                                   hover:text-danger transition-colors"
                    >
                      <lucide-icon [img]="ic.X" [size]="16" />
                    </button>
                  }
                  @if (v.statut === 'effectuee') {
                    <button
                      (click)="genererContrat(v)"
                      title="Générer le contrat"
                      class="p-2 rounded-lg text-muted hover:bg-primary-soft
                                   hover:text-primary transition-colors"
                    >
                      <lucide-icon [img]="ic.FileText" [size]="16" />
                    </button>
                  }
                  <button
                    (click)="suppressionId.set(v.id)"
                    title="Supprimer"
                    class="p-2 rounded-lg text-muted hover:bg-danger/10
                                 hover:text-danger transition-colors"
                  >
                    <lucide-icon [img]="ic.Trash2" [size]="16" />
                  </button>
                </td>
              </tr>
            } @empty {
              <tr>
                <td colspan="5" class="td text-center text-muted py-8">
                  Aucune visite ne correspond.
                </td>
              </tr>
            }
          </tbody>
        </table>
      </div>

      @if (p.last_page > 1) {
        <div class="flex items-center justify-center gap-3 mt-5 mb-8">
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

    <!-- ---- Modale de planification ---- -->
    @if (modaleOuverte()) {
      <div
        class="fixed inset-0 z-50 bg-primary-dark/40 backdrop-blur-sm
                  grid place-items-center p-4"
        (click)="modaleOuverte.set(false)"
      >
        <div
          class="bg-white rounded-3xl shadow-card-hover p-7 max-w-md w-full"
          (click)="$event.stopPropagation()"
        >
          <div class="flex items-center justify-between mb-5">
            <h3 class="font-extrabold text-ink text-lg">Planifier une visite</h3>
            <button
              (click)="modaleOuverte.set(false)"
              class="p-2 rounded-lg hover:bg-primary-soft transition-colors"
            >
              <lucide-icon [img]="ic.X" [size]="18" />
            </button>
          </div>

          <label class="lbl">Bien à visiter *</label>
          <select [(ngModel)]="nf.property_id" class="inp mb-4">
            <option [ngValue]="null">Sélectionnez un bien</option>
            @for (b of biens(); track b.id) {
              <option [ngValue]="b.id">{{ b.titre }} — {{ b.quartier }}</option>
            }
          </select>

          <label class="lbl">Client *</label>
          <select [(ngModel)]="nf.client_id" class="inp mb-4">
            <option [ngValue]="null">Sélectionnez un client</option>
            @for (c of clients(); track c.id) {
              <option [ngValue]="c.id">{{ c.name }}</option>
            }
          </select>

          <label class="lbl">Date et heure *</label>
          <input
            type="datetime-local"
            [(ngModel)]="nf.date_heure"
            [min]="maintenant"
            class="inp mb-6"
          />

          <button
            (click)="planifier()"
            [disabled]="envoi() || !planifValide()"
            class="w-full py-3 rounded-xl bg-primary text-white font-bold text-sm
                         shadow-card hover:bg-primary-dark transition-all
                         disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {{ envoi() ? 'Planification…' : 'Planifier la visite' }}
          </button>
        </div>
      </div>
    }

    <!-- ---- Confirmation suppression ---- -->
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
          <h3 class="font-extrabold text-ink text-lg">Supprimer cette visite ?</h3>
          <p class="text-sm text-muted mt-1 mb-6">Cette action est définitive.</p>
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
              class="flex-1 py-2.5 rounded-xl bg-danger text-white text-sm font-bold
                           hover:bg-red-600 transition-colors"
            >
              Supprimer
            </button>
          </div>
        </div>
      </div>
    }
  `,
  styles: [
    `
      .th {
        text-align: left;
        padding: 14px 16px;
        font-size: 11px;
        font-weight: 700;
        text-transform: uppercase;
        letter-spacing: 0.05em;
        color: var(--color-muted);
      }
      .th.text-right {
        text-align: right;
      }
      .td {
        padding: 12px 16px;
      }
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
export class VisitsPageComponent implements OnInit {
  private service = inject(VisitService);
  private propertyService = inject(PropertyService);
  private userService = inject(UserService);
  private toastr = inject(ToastrService);
  private router = inject(Router);

  readonly ic = {
    Search,
    ChevronLeft,
    ChevronRight,
    Plus,
    Calendar,
    Clock,
    MapPin,
    Check,
    X,
    CircleCheck,
    Trash2,
    CalendarClock,
    FileText,
  };

  statutFiltre = '';
  private pageCourante = 1;
  readonly maintenant = new Date().toISOString().slice(0, 16);

  readonly page = signal<Pagine<Visite> | null>(null);
  readonly duJour = signal<Visite[]>([]);
  readonly chargement = signal(true);
  readonly modaleOuverte = signal(false);
  readonly suppressionId = signal<number | null>(null);
  readonly envoi = signal(false);
  readonly biens = signal<Property[]>([]);
  readonly clients = signal<Utilisateur[]>([]);

  nf: { property_id: number | null; client_id: number | null; date_heure: string } = {
    property_id: null,
    client_id: null,
    date_heure: '',
  };

  ngOnInit(): void {
    this.charger();
    this.chargerJour();
  }

  statutInfo(s: string) {
    return STATUTS[s] ?? { label: s, classe: 'bg-surface text-muted' };
  }

  filtrer(s: string): void {
    this.statutFiltre = s;
    this.pageCourante = 1;
    this.charger();
  }

  allerPage(n: number): void {
    this.pageCourante = n;
    this.charger();
  }

  charger(): void {
    this.chargement.set(true);
    this.service.lister({ statut: this.statutFiltre, page: this.pageCourante }).subscribe({
      next: (p) => {
        this.page.set(p);
        this.chargement.set(false);
      },
      error: () => this.chargement.set(false),
    });
  }

  chargerJour(): void {
    this.service.jour().subscribe((v) => this.duJour.set(v));
  }

  ouvrirPlanif(): void {
    // Charge les biens publiés et les clients pour les listes déroulantes
    this.propertyService.lister({ page: 1 }).subscribe((p) => this.biens.set(p.data));
    this.userService.lister({ role: 'client', page: 1 }).subscribe((p) => this.clients.set(p.data));
    this.modaleOuverte.set(true);
  }

  planifValide(): boolean {
    return !!(this.nf.property_id && this.nf.client_id && this.nf.date_heure);
  }

  planifier(): void {
    if (!this.planifValide()) return;
    this.envoi.set(true);
    this.service
      .planifier({
        property_id: this.nf.property_id!,
        client_id: this.nf.client_id!,
        date_heure: this.nf.date_heure,
      })
      .subscribe({
        next: () => {
          this.toastr.success('Visite planifiée ! 📅');
          this.modaleOuverte.set(false);
          this.envoi.set(false);
          this.nf = { property_id: null, client_id: null, date_heure: '' };
          this.charger();
          this.chargerJour();
        },
        error: (err) => {
          const messages = err?.error?.errors
            ? Object.values(err.error.errors).flat().join(' ')
            : (err?.error?.message ?? 'Impossible de planifier.');
          this.toastr.error(messages as string);
          this.envoi.set(false);
        },
      });
  }

  changerStatut(v: Visite, statut: string): void {
    this.service.changerStatut(v.id, statut).subscribe({
      next: () => {
        this.toastr.success('Statut mis à jour.');
        this.charger();
        this.chargerJour();
      },
      error: () => this.toastr.error('Impossible de changer le statut.'),
    });
  }

  genererContrat(v: Visite): void {
    if (!v.property?.id || !v.client?.id) {
      this.toastr.error('Bien ou client introuvable pour cette visite.');
      return;
    }
    this.router.navigate(['/admin/contrats'], {
      queryParams: { property_id: v.property.id, client_id: v.client.id, visit_id: v.id },
    });
  }

  confirmerSuppression(): void {
    const id = this.suppressionId();
    if (!id) return;
    this.service.supprimer(id).subscribe({
      next: () => {
        this.toastr.success('Visite supprimée.');
        this.suppressionId.set(null);
        this.charger();
        this.chargerJour();
      },
      error: () => {
        this.toastr.error('Impossible de supprimer.');
        this.suppressionId.set(null);
      },
    });
  }
}
