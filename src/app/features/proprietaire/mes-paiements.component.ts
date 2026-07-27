import { Component, OnInit, inject, signal } from '@angular/core';
import { DatePipe, DecimalPipe } from '@angular/common';
import { ProprietaireService, PaiementProprio, StatsProprio } from './proprietaire.service';
import { Pagine } from '../properties/property.service';
import {
  LucideAngularModule,
  ChevronLeft,
  ChevronRight,
  Wallet,
  TrendingUp,
  CircleCheck,
  Clock,
  Smartphone,
  CreditCard,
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

@Component({
  selector: 'app-mes-paiements',
  standalone: true,
  imports: [DatePipe, DecimalPipe, LucideAngularModule],
  template: `
    <header class="mb-6">
      <h1 class="text-2xl font-extrabold text-ink">Mes paiements</h1>
      <p class="text-sm text-muted mt-0.5">Les revenus générés par vos biens</p>
    </header>

    @if (stats(); as s) {
      <section
        class="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-5"
        style="animation: apparaitre .3s ease both"
      >
        <div class="bg-white rounded-2xl shadow-card p-5">
          <span
            class="w-11 h-11 rounded-xl bg-success/10 text-success grid place-items-center mb-3"
          >
            <lucide-icon [img]="ic.Wallet" [size]="20"
          /></span>
          <p class="text-lg font-extrabold text-ink">{{ s.total_encaisse | number: '1.0-0' }}</p>
          <p class="text-xs font-semibold text-muted">FCFA encaissés</p>
        </div>
        <div class="bg-white rounded-2xl shadow-card p-5">
          <span
            class="w-11 h-11 rounded-xl bg-primary-soft text-primary grid place-items-center mb-3"
          >
            <lucide-icon [img]="ic.TrendingUp" [size]="20"
          /></span>
          <p class="text-lg font-extrabold text-ink">{{ s.ce_mois | number: '1.0-0' }}</p>
          <p class="text-xs font-semibold text-muted">FCFA ce mois</p>
        </div>
        <div class="bg-white rounded-2xl shadow-card p-5">
          <span
            class="w-11 h-11 rounded-xl bg-success/10 text-success grid place-items-center mb-3"
          >
            <lucide-icon [img]="ic.CircleCheck" [size]="20"
          /></span>
          <p class="text-2xl font-extrabold text-ink">{{ s.reussies }}</p>
          <p class="text-xs font-semibold text-muted">Paiements réussis</p>
        </div>
        <div class="bg-white rounded-2xl shadow-card p-5">
          <span
            class="w-11 h-11 rounded-xl bg-warning/10 text-warning grid place-items-center mb-3"
          >
            <lucide-icon [img]="ic.Clock" [size]="20"
          /></span>
          <p class="text-lg font-extrabold text-ink">{{ s.en_attente | number: '1.0-0' }}</p>
          <p class="text-xs font-semibold text-muted">FCFA en attente</p>
        </div>
      </section>
    }

    @if (chargement()) {
      <p class="text-muted">Chargement…</p>
    } @else if (page(); as p) {
      @if (p.data.length === 0) {
        <div class="bg-white rounded-2xl shadow-card p-12 text-center">
          <lucide-icon [img]="ic.Wallet" [size]="36" class="text-muted mx-auto mb-3" />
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
                <th class="th hidden sm:table-cell">Locataire</th>
                <th class="th">Montant</th>
                <th class="th">Moyen</th>
                <th class="th">Statut</th>
                <th class="th hidden lg:table-cell">Date</th>
              </tr>
            </thead>
            <tbody>
              @for (t of p.data; track t.id) {
                <tr
                  class="border-b border-surface last:border-0 hover:bg-surface/60 transition-colors"
                >
                  <td class="td font-bold text-primary">{{ t.reference }}</td>
                  <td class="td hidden md:table-cell text-muted truncate max-w-36">
                    {{ t.property?.titre ?? '—' }}
                  </td>
                  <td class="td hidden sm:table-cell text-muted">{{ t.client?.name ?? '—' }}</td>
                  <td class="td font-extrabold text-ink tabular-nums">
                    {{ t.montant | number: '1.0-0' }}
                  </td>
                  <td class="td">
                    <span
                      class="inline-flex items-center gap-1.5 text-xs font-bold px-2.5 py-1 rounded-full"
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
                      >{{ statutInfo(t.statut).label }}</span
                    >
                  </td>
                  <td class="td hidden lg:table-cell text-muted">
                    {{ t.paye_le | date: 'dd/MM/yyyy' }}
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
export class MesPaiementsComponent implements OnInit {
  private service = inject(ProprietaireService);

  readonly ic = { ChevronLeft, ChevronRight, Wallet, TrendingUp, CircleCheck, Clock };
  private pageCourante = 1;

  readonly page = signal<Pagine<PaiementProprio> | null>(null);
  readonly stats = signal<StatsProprio | null>(null);
  readonly chargement = signal(true);

  ngOnInit(): void {
    this.charger();
    this.service.statsPaiements().subscribe((s) => this.stats.set(s));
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
    this.service.paiements({ page: this.pageCourante }).subscribe({
      next: (p) => {
        this.page.set(p);
        this.chargement.set(false);
      },
      error: () => this.chargement.set(false),
    });
  }
}
