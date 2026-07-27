import { Component, OnInit, inject, signal } from '@angular/core';
import { DatePipe } from '@angular/common';
import { RouterLink } from '@angular/router';
import { AuthService } from '../../core/services/auth.service';
import { AgentService, AgentDashboard } from './agent.service';
import { KpiCardComponent } from '../../shared/ui/kpi-card.component';
import {
  LucideAngularModule,
  Building2,
  CheckCircle,
  CalendarClock,
  CalendarDays,
  CircleCheck,
  Clock,
  MapPin,
  ArrowRight,
} from 'lucide-angular';

@Component({
  selector: 'app-agent-dashboard',
  standalone: true,
  imports: [DatePipe, RouterLink, KpiCardComponent, LucideAngularModule],
  template: `
    <header class="mb-6">
      <h1 class="text-2xl font-extrabold text-ink">Bonjour, {{ auth.user()?.name }} 👋</h1>
      <p class="text-sm text-muted mt-0.5">Votre activité commerciale du jour</p>
    </header>

    @if (data(); as d) {
      <!-- KPIs -->
      <section
        class="grid grid-cols-2 lg:grid-cols-5 gap-4 mb-5"
        style="animation: apparaitre .3s ease both"
      >
        <ui-kpi-card label="Biens gérés" [valeur]="d.kpis.biens_geres" [icone]="ic.Building2" />
        <ui-kpi-card
          label="Disponibles"
          [valeur]="d.kpis.biens_disponibles"
          [icone]="ic.CheckCircle"
          fond="bg-success/10"
          couleur="text-success"
        />
        <ui-kpi-card
          label="Visites aujourd'hui"
          [valeur]="d.kpis.visites_jour"
          [icone]="ic.CalendarClock"
          fond="bg-warning/10"
          couleur="text-warning"
        />
        <ui-kpi-card label="À venir" [valeur]="d.kpis.visites_avenir" [icone]="ic.CalendarDays" />
        <ui-kpi-card
          label="Effectuées"
          [valeur]="d.kpis.visites_faites"
          [icone]="ic.CircleCheck"
          fond="bg-success/10"
          couleur="text-success"
        />
      </section>

      <section
        class="grid lg:grid-cols-2 gap-4 mb-8"
        style="animation: apparaitre .3s ease .1s both"
      >
        <!-- Planning du jour -->
        <div class="bg-white rounded-2xl shadow-card p-6">
          <h2 class="font-bold text-ink flex items-center gap-2 mb-4">
            <lucide-icon [img]="ic.CalendarClock" [size]="18" class="text-primary" />
            Mon planning du jour
          </h2>
          @if (d.planning_jour.length === 0) {
            <p class="text-sm text-muted text-center py-8">Aucune visite prévue aujourd'hui.</p>
          } @else {
            <div class="flex flex-col gap-3">
              @for (v of d.planning_jour; track v.id) {
                <div
                  class="flex items-center gap-3 p-3 rounded-xl bg-surface
                         hover:bg-primary-soft transition-colors"
                >
                  <div class="text-center shrink-0 w-14">
                    <p class="text-lg font-extrabold text-primary">
                      {{ v.date_heure | date: 'HH:mm' }}
                    </p>
                  </div>
                  <div class="flex-1 min-w-0">
                    <p class="text-sm font-bold text-ink truncate">{{ v.property?.titre }}</p>
                    <p class="flex items-center gap-1 text-xs text-muted">
                      <lucide-icon [img]="ic.MapPin" [size]="11" /> {{ v.property?.quartier }} ·
                      {{ v.client?.name }}
                    </p>
                  </div>
                </div>
              }
            </div>
          }
        </div>

        <!-- Prochaines visites -->
        <div class="bg-white rounded-2xl shadow-card p-6">
          <div class="flex items-center justify-between mb-4">
            <h2 class="font-bold text-ink">Prochaines visites</h2>
            <a
              routerLink="/agent/visites"
              class="flex items-center gap-1.5 text-sm font-semibold text-primary hover:gap-2.5 transition-all"
            >
              Voir tout <lucide-icon [img]="ic.ArrowRight" [size]="16" />
            </a>
          </div>
          @if (d.prochaines.length === 0) {
            <p class="text-sm text-muted text-center py-8">Aucune visite à venir.</p>
          } @else {
            <div class="flex flex-col gap-3">
              @for (v of d.prochaines; track v.id) {
                <div
                  class="flex items-center gap-3 pb-3 border-b border-surface last:border-0
                         hover:bg-surface/60 transition-colors rounded-lg px-2 -mx-2"
                >
                  <span
                    class="w-10 h-10 rounded-xl bg-warning/10 text-warning grid place-items-center shrink-0"
                  >
                    <lucide-icon [img]="ic.Clock" [size]="18" />
                  </span>
                  <div class="flex-1 min-w-0">
                    <p class="text-sm font-bold text-ink truncate">{{ v.property?.titre }}</p>
                    <p class="text-xs text-muted">{{ v.client?.name }}</p>
                  </div>
                  <p class="text-xs font-semibold text-muted shrink-0">
                    {{ v.date_heure | date: 'dd/MM HH:mm' }}
                  </p>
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
export class AgentDashboardComponent implements OnInit {
  private service = inject(AgentService);
  readonly auth = inject(AuthService);

  readonly ic = {
    Building2,
    CheckCircle,
    CalendarClock,
    CalendarDays,
    CircleCheck,
    Clock,
    MapPin,
    ArrowRight,
  };
  readonly data = signal<AgentDashboard | null>(null);

  ngOnInit(): void {
    this.service.dashboard().subscribe((d) => this.data.set(d));
  }
}
