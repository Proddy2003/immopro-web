import { Component, OnInit, inject, signal } from '@angular/core';
import { DatePipe, DecimalPipe } from '@angular/common';
import { ClientService, PaiementClient } from './client.service';
import { Pagine } from '../properties/property.service';
import {
  LucideAngularModule,
  Wallet,
  ChevronLeft,
  ChevronRight,
  Smartphone,
  CreditCard,
  Receipt,
} from 'lucide-angular';

const METHODES: Record<string, { label: string; icone: any; classe: string }> = {
  wave: { label: 'Wave', icone: Smartphone, classe: 'bg-primary-soft text-primary' },
  orange_money: { label: 'Orange Money', icone: Smartphone, classe: 'bg-warning/10 text-warning' },
  carte: { label: 'Carte bancaire', icone: CreditCard, classe: 'bg-success/10 text-success' },
};

const STATUTS: Record<string, { label: string; classe: string }> = {
  reussi: { label: 'Réussi', classe: 'bg-success/10 text-success' },
  en_attente: { label: 'En attente', classe: 'bg-warning/10 text-warning' },
  echoue: { label: 'Échoué', classe: 'bg-danger/10 text-danger' },
};

/**
 * Espace Client — « Mes transactions »
 * Cas d'utilisation : Suivre ses paiements (classe Paiement du diagramme).
 * À placer dans : src/app/features/client/mes-paiements-client.component.ts
 */
@Component({
  selector: 'app-mes-paiements-client',
  standalone: true,
  imports: [DatePipe, DecimalPipe, LucideAngularModule],
  template: `
    <header class="mb-6">
      <h1 class="text-2xl font-extrabold text-ink">Mes transactions</h1>
      <p class="text-sm text-muted mt-0.5">Historique de vos paiements</p>
    </header>

    <!-- Récapitulatif -->
    <section
      class="grid grid-cols-2 lg:grid-cols-3 gap-4 mb-5"
      style="animation: apparaitre .3s ease both"
    >
      <div class="bg-white rounded-2xl shadow-card p-5">
        <span class="w-11 h-11 rounded-xl bg-success/10 text-success grid place-items-center mb-3">
          <lucide-icon [img]="ic.Wallet" [size]="20" />
        </span>
        <p class="text-lg font-extrabold text-ink">{{ totalPaye() | number: '1.0-0' }}</p>
        <p class="text-xs font-semibold text-muted">FCFA payés</p>
      </div>
      <div class="bg-white rounded-2xl shadow-card p-5">
        <span
          class="w-11 h-11 rounded-xl bg-primary-soft text-primary grid place-items-center mb-3"
        >
          <lucide-icon [img]="ic.Receipt" [size]="20" />
        </span>
        <p class="text-2xl font-extrabold text-ink">{{ page()?.total ?? 0 }}</p>
        <p class="text-xs font-semibold text-muted">Transactions</p>
      </div>
    </section>

    @if (chargement()) {
      <p class="text-muted">Chargement…</p>
    } @else if (page(); as p) {
      @if (p.data.length === 0) {
        <div class="bg-white rounded-2xl shadow-card p-12 text-center">
          <lucide-icon [img]="ic.Wallet" [size]="40" class="text-muted mx-auto mb-3" />
          <p class="text-muted">Aucun paiement pour le moment.</p>
        </div>
      } @else {
        <div
          class="bg-white rounded-2xl shadow-card overflow-hidden"
          style="animation: apparaitre .3s ease both"
        >
          <table class="w-full text-sm">
            <thead>
              <tr class="border-b border-surface">
                <th class="th">Référence</th>
                <th class="th hidden md:table-cell">Bien</th>
                <th class="th">Montant</th>
                <th class="th">Moyen</th>
                <th class="th">Statut</th>
                <th class="th hidden lg:table-cell">Date</th>
                <th class="th"></th>
              </tr>
            </thead>
            <tbody>
              @for (t of p.data; track t.id) {
                <tr
                  class="border-b border-surface last:border-0 hover:bg-surface/60
                           transition-colors"
                >
                  <td class="td font-bold text-primary">{{ t.reference }}</td>
                  <td class="td hidden md:table-cell text-muted truncate max-w-36">
                    {{ t.property?.titre ?? '—' }}
                  </td>
                  <td class="td font-extrabold text-ink tabular-nums">
                    {{ t.montant | number: '1.0-0' }}
                  </td>
                  <td class="td">
                    <span
                      class="inline-flex items-center gap-1.5 text-xs font-bold
                                 px-2.5 py-1 rounded-full"
                      [class]="methodeInfo(t.methode).classe"
                    >
                      <lucide-icon [img]="methodeInfo(t.methode).icone" [size]="12" />
                      {{ methodeInfo(t.methode).label }}
                    </span>
                  </td>
                  <td class="td">
                    <span
                      class="text-xs font-bold px-2.5 py-1 rounded-full"
                      [class]="statutInfo(t.statut).classe"
                    >
                      {{ statutInfo(t.statut).label }}
                    </span>
                  </td>
                  <td class="td hidden lg:table-cell text-muted">
                    {{ t.paye_le | date: 'dd/MM/yyyy' }}
                  </td>
                  <td class="td text-right">
                    @if (t.statut === 'en_attente') {
                      <button
                        (click)="confirmer(t.id)"
                        [disabled]="confirmationEnCours() === t.id"
                        class="text-xs font-bold text-primary hover:underline disabled:opacity-40"
                      >
                        {{ confirmationEnCours() === t.id ? 'Confirmation…' : 'Confirmer le paiement' }}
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
      .th {
        text-align: left;
        padding: 14px 16px;
        font-size: 11px;
        font-weight: 700;
        text-transform: uppercase;
        letter-spacing: 0.05em;
        color: var(--color-muted);
      }
      .td {
        padding: 12px 16px;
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
export class MesPaiementsClientComponent implements OnInit {
  private service = inject(ClientService);

  readonly ic = { Wallet, ChevronLeft, ChevronRight, Receipt };
  private pageCourante = 1;

  readonly page = signal<Pagine<PaiementClient> | null>(null);
  readonly chargement = signal(true);
  readonly totalPaye = signal(0);
  readonly confirmationEnCours = signal<number | null>(null);

  ngOnInit(): void {
    this.charger();
  }

  /** Simule le retour de la passerelle Wave / Orange Money / carte pour un paiement en attente */
  confirmer(id: number): void {
    this.confirmationEnCours.set(id);
    this.service.confirmerPaiement(id).subscribe({
      next: () => {
        this.confirmationEnCours.set(null);
        this.charger();
      },
      error: () => this.confirmationEnCours.set(null),
    });
  }

  methodeInfo(m: string) {
    return METHODES[m] ?? { label: m, icone: CreditCard, classe: 'bg-surface text-muted' };
  }

  statutInfo(s: string) {
    return STATUTS[s] ?? { label: s, classe: 'bg-surface text-muted' };
  }

  allerPage(n: number): void {
    this.pageCourante = n;
    this.charger();
  }

  charger(): void {
    this.chargement.set(true);
    this.service.paiements(this.pageCourante).subscribe({
      next: (p) => {
        this.page.set(p);
        this.totalPaye.set(
          p.data
            .filter((t) => t.statut === 'reussi')
            .reduce((somme, t) => somme + Number(t.montant), 0),
        );
        this.chargement.set(false);
      },
      error: () => this.chargement.set(false),
    });
  }
}
