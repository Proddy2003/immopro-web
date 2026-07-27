import { Component, OnInit, inject, signal } from '@angular/core';
import { DatePipe } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ToastrService } from 'ngx-toastr';
import { AgentService, VisiteAgent } from './agent.service';
import { Pagine } from '../properties/property.service';
import {
  LucideAngularModule,
  ChevronLeft,
  ChevronRight,
  Check,
  X,
  CircleCheck,
  CalendarClock,
  MessageSquare,
} from 'lucide-angular';

const STATUTS: Record<string, { label: string; classe: string }> = {
  demandee: { label: 'Demandée', classe: 'bg-warning/10 text-warning' },
  confirmee: { label: 'Confirmée', classe: 'bg-primary-soft text-primary' },
  effectuee: { label: 'Effectuée', classe: 'bg-success/10 text-success' },
  annulee: { label: 'Annulée', classe: 'bg-danger/10 text-danger' },
};

@Component({
  selector: 'app-agent-visites',
  standalone: true,
  imports: [DatePipe, FormsModule, LucideAngularModule],
  template: `
    <header class="mb-6">
      <h1 class="text-2xl font-extrabold text-ink">Visites</h1>
      <p class="text-sm text-muted mt-0.5">Gérez les visites de vos biens</p>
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
          <p class="text-muted">Aucune visite pour ces critères.</p>
        </div>
      } @else {
        <div class="flex flex-col gap-3" style="animation: apparaitre .3s ease both">
          @for (v of p.data; track v.id) {
            <div class="bg-white rounded-2xl shadow-card p-4">
              <div class="flex items-center gap-4">
                @if (v.property?.image) {
                  <img
                    [src]="v.property!.image"
                    class="w-14 h-14 rounded-xl object-cover shrink-0"
                  />
                }
                <div class="flex-1 min-w-0">
                  <p class="font-bold text-ink truncate">{{ v.property?.titre }}</p>
                  <p class="text-xs text-muted">
                    {{ v.property?.quartier }} · {{ v.client?.name }}
                  </p>
                  <p class="text-xs font-semibold text-ink mt-0.5">
                    {{ v.date_heure | date: 'dd/MM/yyyy à HH:mm' }}
                  </p>
                </div>
                <span
                  class="text-xs font-bold px-2.5 py-1 rounded-full shrink-0"
                  [class]="statutInfo(v.statut).classe"
                  >{{ statutInfo(v.statut).label }}</span
                >
                <div class="flex gap-1 shrink-0">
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
                      (click)="ouvrirEffectuee(v)"
                      title="Marquer effectuée"
                      class="p-2 rounded-lg text-muted hover:bg-success/10 hover:text-success transition-colors"
                    >
                      <lucide-icon [img]="ic.CircleCheck" [size]="16" />
                    </button>
                  }
                  @if (v.statut === 'demandee' || v.statut === 'confirmee') {
                    <button
                      (click)="changer(v, 'annulee')"
                      title="Refuser"
                      class="p-2 rounded-lg text-muted hover:bg-danger/10 hover:text-danger transition-colors"
                    >
                      <lucide-icon [img]="ic.X" [size]="16" />
                    </button>
                  }
                </div>
              </div>
              @if (v.commentaire) {
                <div class="mt-3 pt-3 border-t border-surface flex items-start gap-2">
                  <lucide-icon
                    [img]="ic.MessageSquare"
                    [size]="14"
                    class="text-muted shrink-0 mt-0.5"
                  />
                  <p class="text-xs text-muted italic">{{ v.commentaire }}</p>
                </div>
              }
            </div>
          }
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

    <!-- Modale : marquer effectuée avec commentaire -->
    @if (visiteEffectuee()) {
      <div
        class="fixed inset-0 z-50 bg-primary-dark/40 backdrop-blur-sm grid place-items-center p-4"
        (click)="visiteEffectuee.set(null)"
      >
        <div
          class="bg-white rounded-3xl shadow-card-hover p-7 max-w-md w-full"
          (click)="$event.stopPropagation()"
        >
          <h3 class="font-extrabold text-ink text-lg mb-1">Visite effectuée</h3>
          <p class="text-sm text-muted mb-5">{{ visiteEffectuee()?.property?.titre }}</p>
          <label class="lbl">Commentaire de suivi (optionnel)</label>
          <textarea
            [(ngModel)]="commentaire"
            rows="4"
            placeholder="Ex : Client très intéressé, souhaite revenir avec son épouse samedi."
            class="inp resize-none mb-6"
          ></textarea>
          <div class="flex gap-3">
            <button
              (click)="visiteEffectuee.set(null)"
              class="flex-1 py-2.5 rounded-xl border border-slate-200 text-sm font-semibold text-muted hover:border-ink hover:text-ink transition-colors"
            >
              Annuler
            </button>
            <button
              (click)="confirmerEffectuee()"
              class="flex-1 py-2.5 rounded-xl bg-success text-white text-sm font-bold hover:bg-green-600 transition-colors"
            >
              Valider
            </button>
          </div>
        </div>
      </div>
    }
  `,
  styles: [
    `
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
export class AgentVisitesComponent implements OnInit {
  private service = inject(AgentService);
  private toastr = inject(ToastrService);

  readonly ic = { ChevronLeft, ChevronRight, Check, X, CircleCheck, CalendarClock, MessageSquare };
  statutFiltre = '';
  private pageCourante = 1;

  readonly page = signal<Pagine<VisiteAgent> | null>(null);
  readonly chargement = signal(true);
  readonly visiteEffectuee = signal<VisiteAgent | null>(null);
  commentaire = '';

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

  changer(v: VisiteAgent, statut: string): void {
    this.service.changerStatut(v.id, statut).subscribe({
      next: () => {
        this.toastr.success('Statut mis à jour.');
        this.charger();
      },
      error: () => this.toastr.error('Action impossible.'),
    });
  }

  ouvrirEffectuee(v: VisiteAgent): void {
    this.commentaire = '';
    this.visiteEffectuee.set(v);
  }

  confirmerEffectuee(): void {
    const v = this.visiteEffectuee();
    if (!v) return;
    this.service.changerStatut(v.id, 'effectuee', this.commentaire || undefined).subscribe({
      next: () => {
        this.toastr.success('Visite marquée effectuée.');
        this.visiteEffectuee.set(null);
        this.charger();
      },
      error: () => this.toastr.error('Action impossible.'),
    });
  }
}
