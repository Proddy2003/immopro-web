import { Component, OnInit, inject, signal } from '@angular/core';
import { DatePipe } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { ToastrService } from 'ngx-toastr';
import { ProprietaireService, VisiteProprio } from './proprietaire.service';
import { Pagine } from '../properties/property.service';
import {
  LucideAngularModule,
  ChevronLeft,
  ChevronRight,
  Clock,
  MapPin,
  Check,
  X,
  CircleCheck,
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
  selector: 'app-mes-visites',
  standalone: true,
  imports: [DatePipe, FormsModule, LucideAngularModule],
  template: `
    <header class="mb-6">
      <h1 class="text-2xl font-extrabold text-ink">Demandes de visite</h1>
      <p class="text-sm text-muted mt-0.5">Les visites demandées sur vos biens</p>
    </header>

    <div class="flex flex-wrap items-center gap-2 mb-4">
      <button (click)="filtrer('')" class="chip" [class.chip-actif]="statutFiltre === ''">
        Toutes
      </button>
      @for (s of ['demandee', 'confirmee', 'effectuee', 'annulee']; track s) {
        <button (click)="filtrer(s)" class="chip" [class.chip-actif]="statutFiltre === s">
          {{ statutInfo(s).label }}
        </button>
      }
    </div>

    @if (chargement()) {
      <p class="text-muted">Chargement…</p>
    } @else if (page(); as p) {
      @if (p.data.length === 0) {
        <div class="bg-white rounded-2xl shadow-card p-12 text-center">
          <lucide-icon [img]="ic.CalendarClock" [size]="36" class="text-muted mx-auto mb-3" />
          <p class="text-muted">Aucune demande de visite pour ces critères.</p>
        </div>
      } @else {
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
                      >{{ statutInfo(v.statut).label }}</span
                    >
                  </td>
                  <td class="td text-right whitespace-nowrap">
                    @if (v.statut === 'demandee') {
                      <button
                        (click)="changer(v, 'confirmee')"
                        title="Confirmer"
                        class="p-2 rounded-lg text-muted hover:bg-primary-soft hover:text-primary transition-colors"
                      >
                        <lucide-icon [img]="ic.Check" [size]="16" />
                      </button>
                    }
                    @if (v.statut === 'confirmee') {
                      <button
                        (click)="changer(v, 'effectuee')"
                        title="Effectuée"
                        class="p-2 rounded-lg text-muted hover:bg-success/10 hover:text-success transition-colors"
                      >
                        <lucide-icon [img]="ic.CircleCheck" [size]="16" />
                      </button>
                    }
                    @if (v.statut === 'demandee' || v.statut === 'confirmee') {
                      <button
                        (click)="ouvrirReprog(v)"
                        title="Reprogrammer"
                        class="p-2 rounded-lg text-muted hover:bg-warning/10 hover:text-warning transition-colors"
                      >
                        <lucide-icon [img]="ic.CalendarClock" [size]="16" />
                      </button>
                      <button
                        (click)="changer(v, 'annulee')"
                        title="Refuser"
                        class="p-2 rounded-lg text-muted hover:bg-danger/10 hover:text-danger transition-colors"
                      >
                        <lucide-icon [img]="ic.X" [size]="16" />
                      </button>
                    }
                    @if (v.statut === 'effectuee') {
                      <button
                        (click)="genererContrat(v)"
                        title="Générer le contrat"
                        class="p-2 rounded-lg text-muted hover:bg-primary-soft hover:text-primary transition-colors"
                      >
                        <lucide-icon [img]="ic.FileText" [size]="16" />
                      </button>
                    }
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

    @if (reprogVisite()) {
      <div
        class="fixed inset-0 z-50 bg-primary-dark/40 backdrop-blur-sm grid place-items-center p-4"
        (click)="reprogVisite.set(null)"
      >
        <div
          class="bg-white rounded-3xl shadow-card-hover p-7 max-w-md w-full"
          (click)="$event.stopPropagation()"
        >
          <h3 class="font-extrabold text-ink text-lg mb-1">Reprogrammer la visite</h3>
          <p class="text-sm text-muted mb-5">{{ reprogVisite()?.property?.titre }}</p>
          <label class="lbl">Nouvelle date et heure</label>
          <input
            type="datetime-local"
            [(ngModel)]="nouvelleDate"
            [min]="maintenant"
            class="inp mb-6"
          />
          <div class="flex gap-3">
            <button
              (click)="reprogVisite.set(null)"
              class="flex-1 py-2.5 rounded-xl border border-slate-200 text-sm font-semibold text-muted hover:border-ink hover:text-ink transition-colors"
            >
              Annuler
            </button>
            <button
              (click)="confirmerReprog()"
              [disabled]="!nouvelleDate"
              class="flex-1 py-2.5 rounded-xl bg-primary text-white text-sm font-bold hover:bg-primary-dark transition-colors disabled:opacity-50"
            >
              Reprogrammer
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
      .chip {
        padding: 6px 14px;
        border-radius: 999px;
        font-size: 13px;
        font-weight: 600;
        border: 1px solid #e2e8f0;
        color: var(--color-muted);
        transition: all 0.15s;
      }
      .chip:hover {
        border-color: var(--color-primary);
      }
      .chip-actif {
        background: var(--color-primary);
        color: #fff;
        border-color: var(--color-primary);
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
export class MesVisitesComponent implements OnInit {
  private service = inject(ProprietaireService);
  private toastr = inject(ToastrService);
  private router = inject(Router);

  readonly ic = { ChevronLeft, ChevronRight, Clock, MapPin, Check, X, CircleCheck, CalendarClock, FileText };
  statutFiltre = '';
  private pageCourante = 1;
  readonly maintenant = new Date().toISOString().slice(0, 16);

  readonly page = signal<Pagine<VisiteProprio> | null>(null);
  readonly chargement = signal(true);
  readonly reprogVisite = signal<VisiteProprio | null>(null);
  nouvelleDate = '';

  ngOnInit(): void {
    this.charger();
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
    this.service.visites({ statut: this.statutFiltre, page: this.pageCourante }).subscribe({
      next: (p) => {
        this.page.set(p);
        this.chargement.set(false);
      },
      error: () => this.chargement.set(false),
    });
  }

  changer(v: VisiteProprio, statut: string): void {
    this.service.changerStatutVisite(v.id, statut).subscribe({
      next: () => {
        this.toastr.success('Statut mis à jour.');
        this.charger();
      },
      error: () => this.toastr.error('Action impossible.'),
    });
  }

  genererContrat(v: VisiteProprio): void {
    if (!v.property?.id || !v.client?.id) {
      this.toastr.error('Bien ou client introuvable pour cette visite.');
      return;
    }
    this.router.navigate(['/proprietaire/contrats'], {
      queryParams: { property_id: v.property.id, client_id: v.client.id, visit_id: v.id },
    });
  }

  ouvrirReprog(v: VisiteProprio): void {
    this.nouvelleDate = '';
    this.reprogVisite.set(v);
  }

  confirmerReprog(): void {
    const v = this.reprogVisite();
    if (!v || !this.nouvelleDate) return;
    this.service.reprogrammerVisite(v.id, this.nouvelleDate).subscribe({
      next: () => {
        this.toastr.success('Visite reprogrammée.');
        this.reprogVisite.set(null);
        this.charger();
      },
      error: () => this.toastr.error('Reprogrammation impossible.'),
    });
  }
}
