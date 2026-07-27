import { Component, OnInit, inject, signal } from '@angular/core';
import { DatePipe, DecimalPipe } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { NgApexchartsModule } from 'ng-apexcharts';
import { PaymentService, Paiement, PaymentStats } from './payment.service';
import { Pagine } from '../properties/property.service';
import {
  LucideAngularModule, ChevronLeft, ChevronRight, Search, Download,
  Wallet, CircleCheck, Clock, Receipt, Smartphone, CreditCard,
} from 'lucide-angular';

const METHODES: Record<string, { label: string; icone: any; couleur: string; classe: string }> = {
  wave:         { label: 'Wave',           icone: Smartphone, couleur: '#2563EB', classe: 'bg-primary-soft text-primary' },
  orange_money: { label: 'Orange Money',   icone: Smartphone, couleur: '#F59E0B', classe: 'bg-warning/10 text-warning' },
  carte:        { label: 'Carte bancaire', icone: CreditCard, couleur: '#22C55E', classe: 'bg-success/10 text-success' },
};

const STATUTS: Record<string, { label: string; classe: string }> = {
  reussi:     { label: 'Réussie',    classe: 'bg-success/10 text-success' },
  en_attente: { label: 'En attente', classe: 'bg-warning/10 text-warning' },
  echoue:     { label: 'Échouée',    classe: 'bg-danger/10 text-danger' },
};

@Component({
  selector: 'app-payments-page',
  standalone: true,
  imports: [DatePipe, DecimalPipe, FormsModule, NgApexchartsModule, LucideAngularModule],
  template: `
    <!-- ---- En-tête ---- -->
    <header class="mb-6 flex items-end justify-between flex-wrap gap-3">
      <div>
        <h1 class="text-2xl font-extrabold text-ink">Transactions</h1>
        <p class="text-sm text-muted mt-0.5">Suivi des paiements et revenus</p>
      </div>
      <button (click)="exporter()" [disabled]="export()"
              class="flex items-center gap-2 px-4 py-2 rounded-full bg-primary text-white
                     text-sm font-semibold shadow-card hover:bg-primary-dark transition-colors
                     disabled:opacity-60 disabled:cursor-wait">
        <lucide-icon [img]="ic.Download" [size]="16" />
        {{ export() ? 'Export…' : 'Exporter le rapport' }}
      </button>
    </header>

    @if (stats(); as s) {
      <!-- ---- Stats ---- -->
      <section class="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-5"
               style="animation: apparaitre .3s ease both">
        <div class="bg-white rounded-2xl shadow-card p-5">
          <span class="w-11 h-11 rounded-xl bg-primary-soft text-primary grid place-items-center mb-3">
            <lucide-icon [img]="ic.Receipt" [size]="20" />
          </span>
          <p class="text-2xl font-extrabold text-ink">{{ s.total }}</p>
          <p class="text-xs font-semibold text-muted">Total des transactions</p>
        </div>
        <div class="bg-white rounded-2xl shadow-card p-5">
          <span class="w-11 h-11 rounded-xl bg-success/10 text-success grid place-items-center mb-3">
            <lucide-icon [img]="ic.Wallet" [size]="20" />
          </span>
          <p class="text-2xl font-extrabold text-ink">
            {{ s.total_encaisse | number:'1.0-0' }} <span class="text-sm">FCFA</span>
          </p>
          <p class="text-xs font-semibold text-muted">Montant total encaissé</p>
        </div>
        <div class="bg-white rounded-2xl shadow-card p-5">
          <span class="w-11 h-11 rounded-xl bg-primary-soft text-primary grid place-items-center mb-3">
            <lucide-icon [img]="ic.CircleCheck" [size]="20" />
          </span>
          <p class="text-2xl font-extrabold text-ink">{{ s.reussies }}</p>
          <p class="text-xs font-semibold text-muted">Transactions réussies</p>
        </div>
        <div class="bg-white rounded-2xl shadow-card p-5">
          <span class="w-11 h-11 rounded-xl bg-warning/10 text-warning grid place-items-center mb-3">
            <lucide-icon [img]="ic.Clock" [size]="20" />
          </span>
          <p class="text-2xl font-extrabold text-ink">{{ s.en_attente }}</p>
          <p class="text-xs font-semibold text-muted">Transactions en attente</p>
        </div>
      </section>

      <!-- ---- Graphique + Donut ---- -->
      <section class="grid lg:grid-cols-5 gap-4 mb-5"
               style="animation: apparaitre .3s ease .1s both">
        <div class="lg:col-span-3 bg-white rounded-2xl shadow-card p-6">
          <h2 class="font-bold text-ink mb-1">Évolution des transactions</h2>
          <p class="text-xs text-muted mb-4">Montant (FCFA) — 30 derniers jours</p>
          <apx-chart
            [series]="[{ name: 'Montant', data: s.evolution.valeurs }]"
            [chart]="{ type: 'area', height: 280, toolbar: { show: false }, fontFamily: 'Inter, sans-serif' }"
            [xaxis]="{ categories: s.evolution.labels, labels: { rotate: 0, style: { fontSize: '10px' } } }"
            [colors]="['#2563EB']"
            [stroke]="{ curve: 'smooth', width: 3 }"
            [fill]="{ type: 'gradient', gradient: { shadeIntensity: 1, opacityFrom: 0.3, opacityTo: 0.02, stops: [0, 95] } }"
            [dataLabels]="{ enabled: false }"
            [grid]="{ borderColor: '#F1F5F9' }"
            [yaxis]="{ labels: { formatter: enMillions } }"
            [tooltip]="{ y: { formatter: enFCFA } }" />
        </div>

        <div class="lg:col-span-2 bg-white rounded-2xl shadow-card p-6">
          <h2 class="font-bold text-ink mb-4">Répartition par moyen de paiement</h2>
          <apx-chart
            [series]="donutValeurs()"
            [chart]="{ type: 'donut', height: 240, fontFamily: 'Inter, sans-serif' }"
            [labels]="donutLabels()"
            [colors]="donutCouleurs()"
            [legend]="{ position: 'bottom', fontSize: '12px' }"
            [dataLabels]="{ enabled: true, formatter: pourcent }"
            [plotOptions]="{ pie: { donut: { size: '68%' } } }"
            [stroke]="{ width: 0 }" />
        </div>
      </section>

      <!-- ---- Liste + Récentes ---- -->
      <section class="grid lg:grid-cols-3 gap-4 mb-8"
               style="animation: apparaitre .3s ease .2s both">
        <div class="lg:col-span-2 bg-white rounded-2xl shadow-card overflow-hidden">
          <div class="p-5 border-b border-surface flex flex-wrap items-center gap-3">
            <h2 class="font-bold text-ink mr-auto">Liste des transactions</h2>
            <div class="flex items-center gap-2 bg-surface border border-slate-200
                        rounded-full px-3 py-1.5">
              <lucide-icon [img]="ic.Search" [size]="14" class="text-muted" />
              <input type="text" [(ngModel)]="recherche" (ngModelChange)="chercher()"
                     placeholder="Rechercher…"
                     class="bg-transparent outline-none text-sm w-32 placeholder:text-muted text-ink" />
            </div>
            <select [(ngModel)]="methodeFiltre" (ngModelChange)="filtrer()"
                    class="px-3 py-1.5 rounded-full border border-slate-200 bg-surface
                           text-xs font-semibold text-ink outline-none">
              <option value="">Tous les moyens</option>
              <option value="wave">Wave</option>
              <option value="orange_money">Orange Money</option>
              <option value="carte">Carte</option>
            </select>
            <select [(ngModel)]="statutFiltre" (ngModelChange)="filtrer()"
                    class="px-3 py-1.5 rounded-full border border-slate-200 bg-surface
                           text-xs font-semibold text-ink outline-none">
              <option value="">Tous les statuts</option>
              <option value="reussi">Réussie</option>
              <option value="en_attente">En attente</option>
              <option value="echoue">Échouée</option>
            </select>
          </div>

          @if (page(); as p) {
            <table class="w-full text-sm">
              <thead>
              <tr class="border-b border-surface">
                <th class="th">Référence</th>
                <th class="th hidden md:table-cell">Bien</th>
                <th class="th">Montant</th>
                <th class="th">Moyen</th>
                <th class="th">Statut</th>
              </tr>
              </thead>
              <tbody>
                @for (t of p.data; track t.id) {
                  <tr class="border-b border-surface last:border-0 hover:bg-surface/60 transition-colors">
                    <td class="td font-bold text-primary">{{ t.reference }}</td>
                    <td class="td hidden md:table-cell text-muted truncate max-w-36">
                      {{ t.property?.titre ?? '—' }}
                    </td>
                    <td class="td font-extrabold text-ink tabular-nums">
                      {{ t.montant | number:'1.0-0' }}
                    </td>
                    <td class="td">
                      <span class="inline-flex items-center gap-1.5 text-xs font-bold px-2.5 py-1
                                   rounded-full" [class]="methodeInfo(t.methode).classe">
                        <lucide-icon [img]="methodeInfo(t.methode).icone" [size]="12" />
                        {{ methodeInfo(t.methode).label }}
                      </span>
                    </td>
                    <td class="td">
                      <span class="text-xs font-bold px-2.5 py-1 rounded-full"
                            [class]="statutInfo(t.statut).classe">
                        {{ statutInfo(t.statut).label }}
                      </span>
                    </td>
                  </tr>
                } @empty {
                  <tr><td colspan="5" class="td text-center text-muted py-8">
                    Aucune transaction.
                  </td></tr>
                }
              </tbody>
            </table>

            @if (p.last_page > 1) {
              <div class="flex items-center justify-center gap-3 py-4">
                <button (click)="allerPage(p.current_page - 1)" [disabled]="p.current_page <= 1"
                        class="p-2 rounded-full bg-surface text-ink disabled:opacity-40
                               hover:bg-primary-soft transition-colors">
                  <lucide-icon [img]="ic.ChevronLeft" [size]="16" />
                </button>
                <span class="text-sm font-semibold text-muted">
                  {{ p.current_page }} / {{ p.last_page }}
                </span>
                <button (click)="allerPage(p.current_page + 1)" [disabled]="p.current_page >= p.last_page"
                        class="p-2 rounded-full bg-surface text-ink disabled:opacity-40
                               hover:bg-primary-soft transition-colors">
                  <lucide-icon [img]="ic.ChevronRight" [size]="16" />
                </button>
              </div>
            }
          }
        </div>

        <div class="bg-white rounded-2xl shadow-card p-6">
          <h2 class="font-bold text-ink mb-4">Transactions récentes</h2>
          <div class="flex flex-col gap-4">
            @for (r of s.recentes; track $index) {
              <div class="flex items-center gap-3">
                <span class="w-10 h-10 rounded-xl grid place-items-center shrink-0"
                      [class]="methodeInfo(r.methode).classe">
                  <lucide-icon [img]="methodeInfo(r.methode).icone" [size]="18" />
                </span>
                <div class="flex-1 min-w-0">
                  <p class="text-sm font-bold text-ink truncate">
                    Paiement via {{ methodeInfo(r.methode).label }}
                  </p>
                  <p class="text-xs text-muted truncate">{{ r.client }}</p>
                </div>
                <div class="text-right shrink-0">
                  <p class="text-sm font-extrabold text-ink tabular-nums">
                    {{ r.montant | number:'1.0-0' }}
                  </p>
                  <p class="text-xs text-muted">{{ r.paye_le | date:'dd/MM' }}</p>
                </div>
              </div>
            }
          </div>
        </div>
      </section>
    }
  `,
  styles: [`
    .th { text-align: left; padding: 12px 16px; font-size: 11px; font-weight: 700;
      text-transform: uppercase; letter-spacing: .05em; color: var(--color-muted); }
    .td { padding: 12px 16px; }
    @keyframes apparaitre {
      from { opacity: 0; transform: translateY(10px); }
      to { opacity: 1; transform: translateY(0); }
    }
  `],
})
export class PaymentsPageComponent implements OnInit {
  private service = inject(PaymentService);

  readonly ic = { ChevronLeft, ChevronRight, Search, Download,
    Wallet, CircleCheck, Clock, Receipt };

  recherche = '';
  methodeFiltre = '';
  statutFiltre = '';
  private pageCourante = 1;
  private minuteur?: ReturnType<typeof setTimeout>;

  readonly page = signal<Pagine<Paiement> | null>(null);
  readonly stats = signal<PaymentStats | null>(null);
  readonly export = signal(false);

  ngOnInit(): void {
    this.charger();
    this.service.stats().subscribe(s => this.stats.set(s));
  }

  methodeInfo(m: string) {
    return METHODES[m] ?? { label: m, icone: CreditCard, couleur: '#64748B', classe: 'bg-surface text-muted' };
  }
  statutInfo(s: string) {
    return STATUTS[s] ?? { label: s, classe: 'bg-surface text-muted' };
  }

  donutLabels(): string[] {
    return (this.stats()?.par_methode ?? []).map(m => this.methodeInfo(m.methode).label);
  }
  donutValeurs(): number[] {
    return (this.stats()?.par_methode ?? []).map(m => m.total);
  }
  donutCouleurs(): string[] {
    return (this.stats()?.par_methode ?? []).map(m => this.methodeInfo(m.methode).couleur);
  }

  chercher(): void {
    clearTimeout(this.minuteur);
    this.minuteur = setTimeout(() => { this.pageCourante = 1; this.charger(); }, 300);
  }
  filtrer(): void {
    this.pageCourante = 1;
    this.charger();
  }
  allerPage(n: number): void {
    this.pageCourante = n;
    this.charger();
  }

  charger(): void {
    this.service.lister({
      methode: this.methodeFiltre, statut: this.statutFiltre,
      search: this.recherche, page: this.pageCourante,
    }).subscribe({ next: p => this.page.set(p) });
  }

  exporter(): void {
    this.export.set(true);
    this.service.exporter().subscribe({
      next: (lignes) => {
        if (lignes.length) {
          const entetes = ['Référence', 'Client', 'Bien', 'Montant (FCFA)', 'Méthode', 'Statut', 'Date'];
          const rangs = lignes.map(l => [
            l.reference, l.client ?? '', l.bien ?? '',
            l.montant, l.methode, l.statut, l.date,
          ]);
          const csv = [entetes, ...rangs]
            .map(ligne => ligne.map(c => `"${String(c).replace(/"/g, '""')}"`).join(';'))
            .join('\n');
          const blob = new Blob(['\uFEFF' + csv], { type: 'text/csv;charset=utf-8;' });
          const url = URL.createObjectURL(blob);
          const a = document.createElement('a');
          a.href = url;
          a.download = `transactions_immopro_${new Date().toISOString().slice(0, 10)}.csv`;
          a.click();
          URL.revokeObjectURL(url);
        }
        this.export.set(false);
      },
      error: () => this.export.set(false),
    });
  }

  enMillions = (v: number) => (v / 1_000_000).toFixed(0) + ' M';
  enFCFA = (v: number) => new Intl.NumberFormat('fr-FR').format(v) + ' FCFA';
  pourcent = (val: number) => val.toFixed(0) + '%';
}
