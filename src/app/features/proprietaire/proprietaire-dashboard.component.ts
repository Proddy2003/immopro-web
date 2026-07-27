import { Component, OnInit, inject, signal } from '@angular/core';
import { DatePipe } from '@angular/common';
import { RouterLink } from '@angular/router';
import { NgApexchartsModule } from 'ng-apexcharts';
import { AuthService } from '../../core/services/auth.service';
import { ProprietaireService, ProprioDashboard } from './proprietaire.service';
import { PropertyCardComponent } from '../../shared/ui/property-card.component';
import { KpiCardComponent } from '../../shared/ui/kpi-card.component';
import {
  LucideAngularModule,
  Building2,
  CheckCircle,
  Home,
  CalendarClock,
  Wallet,
  TrendingUp,
  ArrowRight,
} from 'lucide-angular';

const BADGES: Record<string, string> = {
  en_attente: 'bg-warning text-white',
  publie: 'bg-success text-white',
  loue: 'bg-primary text-white',
  vendu: 'bg-purple-600 text-white',
};
const LABELS: Record<string, string> = {
  en_attente: 'En attente',
  publie: 'Publié',
  loue: 'Loué',
  vendu: 'Vendu',
};

@Component({
  selector: 'app-proprietaire-dashboard',
  standalone: true,
  imports: [
    DatePipe,
    RouterLink,
    NgApexchartsModule,
    PropertyCardComponent,
    KpiCardComponent,
    LucideAngularModule,
  ],
  template: `
    <header class="mb-6">
      <h1 class="text-2xl font-extrabold text-ink">Bonjour, {{ auth.user()?.name }} 👋</h1>
      <p class="text-sm text-muted mt-0.5">Voici l'activité de vos biens</p>
    </header>

    @if (data(); as d) {
      <!-- KPIs -->
      <section
        class="grid grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-4 mb-5"
        style="animation: apparaitre .3s ease both"
      >
        <ui-kpi-card label="Mes biens" [valeur]="d.kpis.total_biens" [icone]="ic.Building2" />
        <ui-kpi-card
          label="Publiés"
          [valeur]="d.kpis.biens_publies"
          [icone]="ic.CheckCircle"
          fond="bg-success/10"
          couleur="text-success"
        />
        <ui-kpi-card
          label="Loués / Vendus"
          [valeur]="d.kpis.biens_loues"
          [icone]="ic.Home"
          fond="bg-warning/10"
          couleur="text-warning"
        />
        <ui-kpi-card
          label="Visites en attente"
          [valeur]="d.kpis.visites_attente"
          [icone]="ic.CalendarClock"
        />
        <ui-kpi-card
          label="Revenus du mois"
          [valeur]="d.kpis.revenus_mois"
          [icone]="ic.Wallet"
          fond="bg-success/10"
          couleur="text-success"
          suffixe="FCFA"
        />
        <ui-kpi-card
          label="Revenus totaux"
          [valeur]="d.kpis.revenus_total"
          [icone]="ic.TrendingUp"
          fond="bg-purple-100"
          couleur="text-purple-600"
          suffixe="FCFA"
        />
      </section>

      <!-- Graphique revenus -->
      <section
        class="bg-white rounded-2xl shadow-card p-6 mb-5"
        style="animation: apparaitre .3s ease .1s both"
      >
        <h2 class="font-bold text-ink mb-1">Mes revenus</h2>
        <p class="text-xs text-muted mb-4">6 derniers mois</p>
        <apx-chart
          [series]="[
            { name: 'Locations', data: d.revenus.locations },
            { name: 'Ventes', data: d.revenus.ventes },
          ]"
          [chart]="{
            type: 'area',
            height: 300,
            toolbar: { show: false },
            fontFamily: 'Inter, sans-serif',
          }"
          [xaxis]="{ categories: d.revenus.labels }"
          [colors]="['#2563EB', '#22C55E']"
          [stroke]="{ curve: 'smooth', width: 3 }"
          [fill]="{
            type: 'gradient',
            gradient: { shadeIntensity: 1, opacityFrom: 0.25, opacityTo: 0.02, stops: [0, 95] },
          }"
          [dataLabels]="{ enabled: false }"
          [grid]="{ borderColor: '#F1F5F9' }"
          [legend]="{ position: 'top', horizontalAlign: 'right' }"
          [yaxis]="{ labels: { formatter: enMillions } }"
          [tooltip]="{ y: { formatter: enFCFA } }"
        />
      </section>

      <!-- Mes biens + Visites récentes -->
      <section
        class="grid lg:grid-cols-3 gap-4 mb-8"
        style="animation: apparaitre .3s ease .2s both"
      >
        <div class="lg:col-span-2">
          <div class="flex items-center justify-between mb-4">
            <h2 class="font-bold text-ink">Mes derniers biens</h2>
            <a
              routerLink="/proprietaire/biens"
              class="flex items-center gap-1.5 text-sm font-semibold text-primary hover:gap-2.5 transition-all"
              >Voir tout <lucide-icon [img]="ic.ArrowRight" [size]="16" />
            </a>
          </div>
          <div class="grid sm:grid-cols-2 gap-4">
            @for (b of d.derniers_biens; track b.id) {
              <a [routerLink]="['/proprietaire/biens', b.id]" class="block relative">
                <!-- On masque le badge interne de la carte : un seul badge de statut ci-dessous -->
                <ui-property-card [bien]="versCarte(b)" />
                <span
                  class="absolute top-3 left-3 px-2.5 py-1 rounded-full text-xs font-bold"
                  [class]="badge(b.statut)"
                  >{{ label(b.statut) }}</span
                >
              </a>
            }
          </div>
        </div>

        <div class="bg-white rounded-2xl shadow-card p-6">
          <h2 class="font-bold text-ink mb-4">Visites récentes</h2>
          @if (d.visites_recentes.length === 0) {
            <p class="text-sm text-muted text-center py-6">Aucune visite pour le moment.</p>
          } @else {
            <div class="flex flex-col gap-3">
              @for (v of d.visites_recentes; track v.id) {
                <div
                  class="flex items-center gap-3 pb-3 border-b border-surface last:border-0
                         hover:bg-surface/60 transition-colors rounded-lg px-2 -mx-2"
                >
                  <span
                    class="w-9 h-9 rounded-full bg-primary-soft text-primary font-bold
                               grid place-items-center text-xs shrink-0"
                  >
                    {{ initialesClient(v.client?.name) }}
                  </span>
                  <div class="flex-1 min-w-0">
                    <p class="text-sm font-bold text-ink truncate">{{ v.property?.titre }}</p>
                    <p class="text-xs text-muted">
                      {{ v.client?.name }} · {{ v.date_heure | date: 'dd/MM HH:mm' }}
                    </p>
                  </div>
                </div>
              }
            </div>
          }
        </div>
      </section>
    } @else {
      <p class="text-muted">Chargement…</p>
    }
  `,
  styles: [
    `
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
export class ProprietaireDashboardComponent implements OnInit {
  private service = inject(ProprietaireService);
  readonly auth = inject(AuthService);

  readonly ic = { Building2, CheckCircle, Home, CalendarClock, Wallet, TrendingUp, ArrowRight };
  readonly data = signal<ProprioDashboard | null>(null);

  ngOnInit(): void {
    this.service.dashboard().subscribe((d) => this.data.set(d));
  }

  versCarte(b: any) {
    return {
      titre: b.titre,
      quartier: b.quartier,
      prix: b.prix,
      transaction: b.transaction,
      image: b.image,
      vues: b.vues,
      favoris: b.favoris,
    };
  }

  badge(s: string): string {
    return BADGES[s] ?? 'bg-surface text-muted';
  }

  label(s: string): string {
    return LABELS[s] ?? s;
  }

  initialesClient(nom?: string | null): string {
    if (!nom) return '?';
    return nom
      .split(' ')
      .map((m) => m[0])
      .join('')
      .slice(0, 2)
      .toUpperCase();
  }

  enMillions = (v: number) => (v / 1_000_000).toFixed(0) + ' M';
  enFCFA = (v: number) => new Intl.NumberFormat('fr-FR').format(v) + ' FCFA';
}
