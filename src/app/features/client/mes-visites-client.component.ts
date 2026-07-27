import { Component, OnInit, inject, signal } from '@angular/core';
import { DatePipe } from '@angular/common';
import { RouterLink } from '@angular/router';
import { ClientService, VisiteClient } from './client.service';
import { Pagine } from '../properties/property.service';
import { LucideAngularModule, ChevronLeft, ChevronRight, MapPin } from 'lucide-angular';

const STATUTS: Record<string, { label: string; classe: string }> = {
  demandee: { label: 'Demandée', classe: 'bg-warning/10 text-warning' },
  confirmee: { label: 'Confirmée', classe: 'bg-primary-soft text-primary' },
  effectuee: { label: 'Effectuée', classe: 'bg-success/10 text-success' },
  annulee: { label: 'Annulée', classe: 'bg-danger/10 text-danger' },
};

/**
 * Espace Client — « Mes visites »
 * Cas d'utilisation : Suivre ses demandes de visite (classe Visite du diagramme).
 * À placer dans : src/app/features/client/mes-visites-client.component.ts
 */
@Component({
  selector: 'app-mes-visites-client',
  standalone: true,
  imports: [DatePipe, RouterLink, LucideAngularModule],
  template: `
    <header class="mb-6">
      <h1 class="text-2xl font-extrabold text-ink">Mes visites</h1>
      <p class="text-sm text-muted mt-0.5">Suivez l'état de vos demandes de visite</p>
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
          <p class="text-muted">
            Aucune visite pour ces critères. Cherchez un bien et demandez une visite !
          </p>
        </div>
      } @else {
        <div class="flex flex-col gap-3" style="animation: apparaitre .3s ease both">
          @for (v of p.data; track v.id) {
            <a
              [routerLink]="v.property ? ['/biens', v.property.id] : null"
              class="bg-white rounded-2xl shadow-card p-4 flex items-center gap-4
                     hover:shadow-card-hover transition-shadow"
            >
              @if (v.property?.image) {
                <img
                  [src]="v.property!.image"
                  class="w-14 h-14 rounded-xl object-cover shrink-0"
                />
              }
              <div class="flex-1 min-w-0">
                <p class="font-bold text-ink truncate">{{ v.property?.titre ?? 'Bien retiré' }}</p>
                <p class="flex items-center gap-1 text-xs text-muted">
                  <lucide-icon [img]="ic.MapPin" [size]="11" /> {{ v.property?.quartier }}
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
            </a>
          }
        </div>

        @if (p.last_page > 1) {
          <div class="flex items-center justify-center gap-3 mt-5 mb-8">
            <button
              (click)="allerPage(p.current_page - 1)"
              [disabled]="p.current_page <= 1"
              class="p-2 rounded-full bg-white shadow-card text-ink disabled:opacity-40
                     hover:bg-primary-soft transition-colors"
            >
              <lucide-icon [img]="ic.ChevronLeft" [size]="18" />
            </button>
            <span class="text-sm font-semibold text-muted">
              Page {{ p.current_page }} / {{ p.last_page }}
            </span>
            <button
              (click)="allerPage(p.current_page + 1)"
              [disabled]="p.current_page >= p.last_page"
              class="p-2 rounded-full bg-white shadow-card text-ink disabled:opacity-40
                     hover:bg-primary-soft transition-colors"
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
export class MesVisitesClientComponent implements OnInit {
  private service = inject(ClientService);

  readonly ic = { ChevronLeft, ChevronRight, MapPin };
  statutFiltre = '';
  private pageCourante = 1;

  readonly page = signal<Pagine<VisiteClient> | null>(null);
  readonly chargement = signal(true);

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
}
