import { Component, OnInit, inject, signal } from '@angular/core';
import { DatePipe, DecimalPipe } from '@angular/common';
import { NgApexchartsModule } from 'ng-apexcharts';
import { KpiCardComponent } from '../../shared/ui/kpi-card.component';
import { CardComponent } from '../../shared/ui/card.component';
import { PropertyCardComponent } from '../../shared/ui/property-card.component';
import { PropertiesMapComponent } from '../../shared/ui/properties-map.component';
import { DashboardService, DashboardData } from './dashboard.service';
import { AuthService } from '../../core/services/auth.service';
import {
  LucideAngularModule,
  Building2,
  Users,
  UserCheck,
  Wallet,
  CalendarCheck,
  Eye,
  Home,
  CreditCard,
  CalendarPlus,
  UserPlus,
} from 'lucide-angular';

const INFOS_ACTIVITE: Record<string, { icone: any; fond: string; couleur: string }> = {
  bien: { icone: Home, fond: 'bg-primary-soft', couleur: 'text-primary' },
  paiement: { icone: CreditCard, fond: 'bg-success/10', couleur: 'text-success' },
  visite: { icone: CalendarPlus, fond: 'bg-warning/10', couleur: 'text-warning' },
  utilisateur: { icone: UserPlus, fond: 'bg-purple-100', couleur: 'text-purple-600' },
};

@Component({
  selector: 'app-dashboard-admin',
  standalone: true,
  imports: [
    DatePipe,
    DecimalPipe,
    NgApexchartsModule,
    LucideAngularModule,
    KpiCardComponent,
    CardComponent,
    PropertyCardComponent,
    PropertiesMapComponent,
  ],
  template: `
    <!-- ---- En-tête ---- -->
    <header class="mb-6 flex items-end justify-between flex-wrap gap-3">
      <div>
        <h1 class="text-2xl font-extrabold text-ink">Bonjour, {{ auth.user()?.name }} 👋</h1>
        <p class="text-sm text-muted mt-0.5 capitalize">{{ aujourdhui }}</p>
      </div>
      <div class="flex items-center gap-1 bg-white rounded-full p-1 shadow-card">
        <button
          (click)="periodeMois.set(3)"
          class="px-4 py-1.5 rounded-full text-sm font-semibold transition-colors"
          [class]="periodeMois() === 3 ? 'bg-primary text-white' : 'text-muted hover:text-primary'"
        >
          3 mois
        </button>
        <button
          (click)="periodeMois.set(6)"
          class="px-4 py-1.5 rounded-full text-sm font-semibold transition-colors"
          [class]="periodeMois() === 6 ? 'bg-primary text-white' : 'text-muted hover:text-primary'"
        >
          6 mois
        </button>
      </div>
    </header>

    @if (chargement()) {
      <p class="text-muted">Chargement des données…</p>
    } @else if (erreur()) {
      <p class="text-danger font-semibold">{{ erreur() }}</p>
    } @else if (data(); as d) {
      <!-- ---- KPIs ---- -->
      <section
        class="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-6 gap-4"
        style="animation: apparaitre .4s ease both"
      >
        <ui-kpi-card label="Biens publiés" [valeur]="d.kpis.biens_publies" [icone]="ic.Building2" />
        <ui-kpi-card
          label="Clients inscrits"
          [valeur]="d.kpis.clients"
          [icone]="ic.Users"
          fond="bg-success/10"
          couleur="text-success"
        />
        <ui-kpi-card
          label="Agents actifs"
          [valeur]="d.kpis.agents"
          [icone]="ic.UserCheck"
          fond="bg-warning/10"
          couleur="text-warning"
        />
        <ui-kpi-card
          label="Revenus (mois)"
          [valeur]="d.kpis.revenus_mois"
          [icone]="ic.Wallet"
          suffixe="FCFA"
        />
        <ui-kpi-card
          label="Visites aujourd'hui"
          [valeur]="d.kpis.visites_jour"
          [icone]="ic.CalendarCheck"
          fond="bg-primary-soft"
          couleur="text-primary"
        />
        <ui-kpi-card
          label="Vues (total)"
          [valeur]="d.kpis.vues_semaine"
          [icone]="ic.Eye"
          fond="bg-danger/10"
          couleur="text-danger"
        />
      </section>

      <!-- ---- Graphiques ---- -->
      <section
        class="grid lg:grid-cols-5 gap-4 mt-4"
        style="animation: apparaitre .4s ease .15s both"
      >
        <!-- Revenus -->
        <ui-card titre="Revenus" [sousTitre]="periodeMois() + ' derniers mois'" class="lg:col-span-3">
          <apx-chart
            [series]="[
              { name: 'Locations', data: tronquer(d.revenus.locations) },
              { name: 'Ventes', data: tronquer(d.revenus.ventes) },
            ]"
            [chart]="{
              type: 'area',
              height: 300,
              toolbar: { show: false },
              fontFamily: 'Inter, sans-serif',
            }"
            [xaxis]="{ categories: tronquer(d.revenus.labels) }"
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
        </ui-card>

        <!-- Ventes vs Locations -->
        <ui-card titre="Transactions" sousTitre="Par mois" class="lg:col-span-2">
          <apx-chart
            [series]="[
              { name: 'Locations', data: tronquer(d.transactions.locations) },
              { name: 'Ventes', data: tronquer(d.transactions.ventes) },
            ]"
            [chart]="{
              type: 'bar',
              height: 300,
              toolbar: { show: false },
              stacked: true,
              fontFamily: 'Inter, sans-serif',
            }"
            [xaxis]="{ categories: tronquer(d.revenus.labels) }"
            [colors]="['#2563EB', '#93C5FD']"
            [plotOptions]="{ bar: { borderRadius: 6, columnWidth: '45%' } }"
            [dataLabels]="{ enabled: false }"
            [grid]="{ borderColor: '#F1F5F9' }"
            [legend]="{ position: 'top', horizontalAlign: 'right' }"
          />
        </ui-card>
      </section>

      <!-- ---- Carte + Derniers biens ---- -->
      <section
        class="grid lg:grid-cols-5 gap-4 mt-4"
        style="animation: apparaitre .4s ease .3s both"
      >
        <ui-card titre="Carte des biens" sousTitre="Dakar" class="lg:col-span-3">
          <div class="h-[380px]">
            <ui-properties-map [marqueurs]="d.marqueurs" />
          </div>
        </ui-card>

        <ui-card titre="Derniers biens" sousTitre="Cette semaine" class="lg:col-span-2">
          <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-1 xl:grid-cols-2 gap-4">
            @for (b of d.derniers_biens; track b.titre) {
              <ui-property-card [bien]="b" />
            }
          </div>
        </ui-card>
      </section>

      <!-- ---- Activité + Paiements ---- -->
      <section
        class="grid lg:grid-cols-2 gap-4 mt-4 mb-8"
        style="animation: apparaitre .4s ease .45s both"
      >
        <!-- Activité récente : fusion réelle biens / paiements / visites / inscriptions -->
        <ui-card titre="Activité récente" sousTitre="En direct">
          <div class="flex flex-col">
            @if (d.activite_recente.length === 0) {
              <p class="text-sm text-muted text-center py-6">Aucune activité récente.</p>
            }
            @for (a of d.activite_recente; track a.date + a.titre) {
              <div
                class="flex items-start gap-3 py-3 border-b border-surface last:border-0
                       hover:bg-surface/60 transition-colors rounded-lg px-2 -mx-2"
              >
                <span
                  class="w-9 h-9 rounded-xl grid place-items-center shrink-0"
                  [class]="infoActivite(a.type).fond"
                >
                  <lucide-icon
                    [img]="infoActivite(a.type).icone"
                    [size]="16"
                    [class]="infoActivite(a.type).couleur"
                  />
                </span>
                <div class="flex-1 min-w-0">
                  <p class="text-sm font-semibold text-ink truncate">{{ a.titre }}</p>
                  <p class="text-xs text-muted truncate">{{ a.detail }}</p>
                </div>
                <span class="text-xs text-muted shrink-0">{{ a.date | date: 'dd/MM HH:mm' }}</span>
              </div>
            }
          </div>
        </ui-card>

        <!-- Paiements récents -->
        <ui-card titre="Paiements récents" sousTitre="Cette semaine">
          <div class="flex flex-col">
            @for (p of d.paiements; track p.ref) {
              <div
                class="flex items-center gap-3 py-3 border-b border-surface last:border-0
                       hover:bg-surface/60 transition-colors rounded-lg px-2 -mx-2"
              >
                <span
                  class="w-9 h-9 rounded-full grid place-items-center text-xs font-bold
                         bg-primary-soft text-primary shrink-0"
                >
                  {{ p.initiales }}
                </span>
                <div class="flex-1 min-w-0">
                  <p class="text-sm font-semibold text-ink truncate">{{ p.client }}</p>
                  <p class="text-xs text-muted">{{ p.methode }} · {{ p.ref }}</p>
                </div>
                <div class="text-right shrink-0">
                  <p class="text-sm font-extrabold text-ink tabular-nums">
                    {{ p.montant | number: '1.0-0' }} FCFA
                  </p>
                  <span
                    class="text-[11px] font-bold px-2 py-0.5 rounded-full"
                    [class]="
                      p.statut === 'Réussi'
                        ? 'bg-success/10 text-success'
                        : 'bg-warning/10 text-warning'
                    "
                  >
                    {{ p.statut }}
                  </span>
                </div>
              </div>
            }
          </div>
        </ui-card>
      </section>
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
export class DashboardAdminComponent implements OnInit {
  private service = inject(DashboardService);
  readonly auth = inject(AuthService);

  readonly ic = {
    Building2,
    Users,
    UserCheck,
    Wallet,
    CalendarCheck,
    Eye,
    Home,
    CreditCard,
    CalendarPlus,
    UserPlus,
  };

  readonly data = signal<DashboardData | null>(null);
  readonly chargement = signal(true);
  readonly erreur = signal<string | null>(null);
  readonly periodeMois = signal(6);

  tronquer<T>(valeurs: T[]): T[] {
    return valeurs.slice(-this.periodeMois());
  }

  readonly aujourdhui = new Date().toLocaleDateString('fr-FR', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });

  infoActivite(type: string) {
    return INFOS_ACTIVITE[type] ?? { icone: Building2, fond: 'bg-surface', couleur: 'text-muted' };
  }

  ngOnInit(): void {
    this.service.charger().subscribe({
      next: (d) => {
        this.data.set(d);
        this.chargement.set(false);
      },
      error: () => {
        this.erreur.set('Impossible de charger les données du serveur.');
        this.chargement.set(false);
      },
    });
  }

  enMillions = (v: number) => (v / 1_000_000).toFixed(0) + ' M';
  enFCFA = (v: number) => new Intl.NumberFormat('fr-FR').format(v) + ' FCFA';
}
