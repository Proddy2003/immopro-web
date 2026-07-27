import { Component, OnInit, inject, signal } from '@angular/core';
import { DatePipe } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { AgentService, VisiteAgent } from './agent.service';
import { Pagine } from '../properties/property.service';
import { LucideAngularModule, CalendarClock, Clock, MapPin, User } from 'lucide-angular';

const STATUTS: Record<string, { label: string; classe: string }> = {
  demandee: { label: 'Demandée', classe: 'bg-warning/10 text-warning' },
  confirmee: { label: 'Confirmée', classe: 'bg-primary-soft text-primary' },
  effectuee: { label: 'Effectuée', classe: 'bg-success/10 text-success' },
  annulee: { label: 'Annulée', classe: 'bg-danger/10 text-danger' },
};

@Component({
  selector: 'app-agent-planning',
  standalone: true,
  imports: [DatePipe, FormsModule, LucideAngularModule],
  template: `
    <header class="mb-6 flex items-end justify-between flex-wrap gap-3">
      <div>
        <h1 class="text-2xl font-extrabold text-ink">Mon planning</h1>
        <p class="text-sm text-muted mt-0.5">Vos visites organisées par date</p>
      </div>
      <input
        type="date"
        [(ngModel)]="date"
        (ngModelChange)="charger()"
        class="px-4 py-2 rounded-full border border-slate-200 bg-white text-sm font-semibold text-ink outline-none"
      />
    </header>

    @if (chargement()) {
      <p class="text-muted">Chargement…</p>
    } @else if (page(); as p) {
      @if (p.data.length === 0) {
        <div class="bg-white rounded-2xl shadow-card p-12 text-center">
          <lucide-icon [img]="ic.CalendarClock" [size]="36" class="text-muted mx-auto mb-3" />
          <p class="text-muted">Aucune visite {{ date ? 'à cette date' : 'planifiée' }}.</p>
        </div>
      } @else {
        <div class="flex flex-col gap-3" style="animation: apparaitre .3s ease both">
          @for (v of p.data; track v.id) {
            <div class="bg-white rounded-2xl shadow-card p-4 flex items-center gap-4">
              <div class="text-center shrink-0 w-20 border-r border-surface pr-4">
                <p class="text-xl font-extrabold text-primary">
                  {{ v.date_heure | date: 'HH:mm' }}
                </p>
                <p class="text-xs text-muted">{{ v.date_heure | date: 'dd/MM' }}</p>
              </div>
              @if (v.property?.image) {
                <img [src]="v.property!.image" class="w-14 h-14 rounded-xl object-cover shrink-0" />
              }
              <div class="flex-1 min-w-0">
                <p class="font-bold text-ink truncate">{{ v.property?.titre }}</p>
                <p class="flex items-center gap-1 text-xs text-muted">
                  <lucide-icon [img]="ic.MapPin" [size]="11" /> {{ v.property?.quartier }}
                </p>
                <p class="flex items-center gap-1 text-xs text-muted mt-0.5">
                  <lucide-icon [img]="ic.User" [size]="11" /> {{ v.client?.name }}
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
export class AgentPlanningComponent implements OnInit {
  private service = inject(AgentService);
  readonly ic = { CalendarClock, Clock, MapPin, User };
  date = '';

  readonly page = signal<Pagine<VisiteAgent> | null>(null);
  readonly chargement = signal(true);

  ngOnInit(): void {
    this.charger();
  }

  statutInfo(s: string) {
    return STATUTS[s] ?? { label: s, classe: 'bg-surface text-muted' };
  }

  charger(): void {
    this.chargement.set(true);
    this.service.visites({ date: this.date, page: 1 }).subscribe({
      next: (p) => {
        this.page.set(p);
        this.chargement.set(false);
      },
      error: () => this.chargement.set(false),
    });
  }
}
