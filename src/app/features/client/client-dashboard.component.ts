import { Component, OnInit, inject, signal } from '@angular/core';
import { DatePipe } from '@angular/common';
import { RouterLink } from '@angular/router';
import { AuthService } from '../../core/services/auth.service';
import { ClientService, ClientDashboard } from './client.service';
import { PropertyCardComponent } from '../../shared/ui/property-card.component';
import { KpiCardComponent } from '../../shared/ui/kpi-card.component';
import {
  LucideAngularModule,
  Heart,
  Calendar,
  CircleCheck,
  Wallet,
  MapPin,
  ArrowRight,
  Search,
} from 'lucide-angular';

const STATUTS: Record<string, { label: string; classe: string }> = {
  demandee: { label: 'Demandée', classe: 'bg-warning/10 text-warning' },
  confirmee: { label: 'Confirmée', classe: 'bg-primary-soft text-primary' },
  effectuee: { label: 'Effectuée', classe: 'bg-success/10 text-success' },
  annulee: { label: 'Annulée', classe: 'bg-danger/10 text-danger' },
};

@Component({
  selector: 'app-client-dashboard',
  standalone: true,
  imports: [DatePipe, RouterLink, PropertyCardComponent, KpiCardComponent, LucideAngularModule],
  template: `
    <header class="mb-6 flex items-end justify-between flex-wrap gap-3">
      <div>
        <h1 class="text-2xl font-extrabold text-ink">Bonjour, {{ auth.user()?.name }} 👋</h1>
        <p class="text-sm text-muted mt-0.5">Bienvenue dans votre espace</p>
      </div>
      <a
        routerLink="/biens"
        class="flex items-center gap-2 px-4 py-2 rounded-full bg-primary text-white
                text-sm font-semibold shadow-card hover:bg-primary-dark transition-colors"
      >
        <lucide-icon [img]="ic.Search" [size]="16" /> Rechercher un bien
      </a>
    </header>

    @if (data(); as d) {
      <section
        class="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-5"
        style="animation: apparaitre .3s ease both"
      >
        <ui-kpi-card
          label="Mes favoris"
          [valeur]="d.kpis.favoris"
          [icone]="ic.Heart"
          fond="bg-danger/10"
          couleur="text-danger"
        />
        <ui-kpi-card label="Visites programmées" [valeur]="d.kpis.visites" [icone]="ic.Calendar" />
        <ui-kpi-card
          label="Visites effectuées"
          [valeur]="d.kpis.visites_faites"
          [icone]="ic.CircleCheck"
          fond="bg-success/10"
          couleur="text-success"
        />
        <ui-kpi-card
          label="FCFA payés"
          [valeur]="d.kpis.paiements"
          [icone]="ic.Wallet"
          fond="bg-purple-100"
          couleur="text-purple-600"
        />
      </section>

      <section
        class="grid lg:grid-cols-3 gap-4 mb-8"
        style="animation: apparaitre .3s ease .1s both"
      >
        <div class="lg:col-span-2">
          <div class="flex items-center justify-between mb-4">
            <h2 class="font-bold text-ink">Mes dernières visites</h2>
            <a
              routerLink="/client/visites"
              class="flex items-center gap-1.5 text-sm font-semibold text-primary hover:gap-2.5 transition-all"
            >
              Voir tout <lucide-icon [img]="ic.ArrowRight" [size]="16" />
            </a>
          </div>
          @if (d.visites_recentes.length === 0) {
            <div class="bg-white rounded-2xl shadow-card p-8 text-center">
              <p class="text-muted">
                Aucune visite pour le moment. Cherchez un bien et demandez une visite !
              </p>
            </div>
          } @else {
            <div class="bg-white rounded-2xl shadow-card overflow-hidden">
              @for (v of d.visites_recentes; track v.id) {
                <div
                  class="flex items-center gap-3 p-4 border-b border-surface last:border-0
                         hover:bg-surface/60 transition-colors"
                >
                  @if (v.property?.image) {
                    <img
                      [src]="v.property!.image"
                      class="w-12 h-12 rounded-xl object-cover shrink-0"
                    />
                  }
                  <div class="flex-1 min-w-0">
                    <p class="font-bold text-ink truncate">{{ v.property?.titre }}</p>
                    <p class="flex items-center gap-1 text-xs text-muted">
                      <lucide-icon [img]="ic.MapPin" [size]="11" /> {{ v.property?.quartier }} ·
                      {{ v.date_heure | date: 'dd/MM HH:mm' }}
                    </p>
                  </div>
                  <span
                    class="text-xs font-bold px-2.5 py-1 rounded-full shrink-0"
                    [class]="statutInfo(v.statut).classe"
                    >{{ statutInfo(v.statut).label }}</span
                  >
                </div>
              }
            </div>
          }
        </div>

        <div>
          <div class="flex items-center justify-between mb-4">
            <h2 class="font-bold text-ink">Mes favoris</h2>
            <a
              routerLink="/client/favoris"
              class="flex items-center gap-1.5 text-sm font-semibold text-primary hover:gap-2.5 transition-all"
            >
              Voir <lucide-icon [img]="ic.ArrowRight" [size]="16" />
            </a>
          </div>
          @if (d.favoris_recents.length === 0) {
            <div class="bg-white rounded-2xl shadow-card p-8 text-center">
              <lucide-icon [img]="ic.Heart" [size]="32" class="text-muted mx-auto mb-2" />
              <p class="text-sm text-muted">
                Aucun favori. Cliquez sur le ❤️ d'un bien pour l'ajouter.
              </p>
            </div>
          } @else {
            <div class="flex flex-col gap-3">
              @for (b of d.favoris_recents; track b.id) {
                <a [routerLink]="['/biens', b.id]" class="block">
                  <ui-property-card [bien]="versCarte(b)" />
                </a>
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
export class ClientDashboardComponent implements OnInit {
  private service = inject(ClientService);
  readonly auth = inject(AuthService);

  readonly ic = { Heart, Calendar, CircleCheck, Wallet, MapPin, ArrowRight, Search };
  readonly data = signal<ClientDashboard | null>(null);

  ngOnInit(): void {
    this.service.dashboard().subscribe((d) => this.data.set(d));
  }

  statutInfo(s: string) {
    return STATUTS[s] ?? { label: s, classe: 'bg-surface text-muted' };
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
}
