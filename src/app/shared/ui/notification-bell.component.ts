import { Component, OnDestroy, OnInit, inject, signal } from '@angular/core';
import { DatePipe } from '@angular/common';
import { RouterLink } from '@angular/router';
import { NotificationService, NotificationItem } from '../../core/services/notification.service';
import { LucideAngularModule, Bell } from 'lucide-angular';

@Component({
  selector: 'ui-notification-bell',
  standalone: true,
  imports: [DatePipe, RouterLink, LucideAngularModule],
  template: `
    <div class="relative">
      <button
        (click)="basculer()"
        class="relative p-2 rounded-lg hover:bg-primary-soft text-ink transition-colors"
        aria-label="Notifications"
      >
        <lucide-icon [img]="ic.Bell" [size]="20" />
        @if (service.nonLues() > 0) {
          <span
            class="absolute -top-0.5 -right-0.5 min-w-[18px] h-[18px] px-1 rounded-full
                   bg-danger text-white text-[10px] font-bold grid place-items-center"
          >
            {{ service.nonLues() > 9 ? '9+' : service.nonLues() }}
          </span>
        }
      </button>

      @if (ouvert()) {
        <div class="fixed inset-0 z-40" (click)="ouvert.set(false)"></div>
        <div
          class="absolute right-0 top-full mt-2 w-80 bg-white rounded-2xl shadow-card-hover
                 border border-slate-200 z-50 overflow-hidden"
          (click)="$event.stopPropagation()"
        >
          <div class="flex items-center justify-between px-4 py-3 border-b border-surface">
            <span class="font-bold text-ink text-sm">Notifications</span>
            @if (service.nonLues() > 0) {
              <button
                (click)="toutMarquerLu()"
                class="text-xs font-semibold text-primary hover:underline"
              >
                Tout marquer lu
              </button>
            }
          </div>
          <div class="max-h-96 overflow-y-auto">
            @if (chargement()) {
              <p class="text-sm text-muted p-4">Chargement…</p>
            } @else if (notifications().length === 0) {
              <p class="text-sm text-muted p-6 text-center">Aucune notification.</p>
            } @else {
              @for (n of notifications(); track n.id) {
                <a
                  [routerLink]="n.lien ?? null"
                  (click)="clicNotification(n)"
                  class="block px-4 py-3 border-b border-surface last:border-0
                         hover:bg-surface/60 transition-colors cursor-pointer"
                  [class.bg-primary-soft]="!n.lu_le"
                >
                  <p class="text-sm font-bold text-ink">{{ n.titre }}</p>
                  <p class="text-xs text-muted mt-0.5">{{ n.message }}</p>
                  <p class="text-[11px] text-muted mt-1">
                    {{ n.created_at | date: 'dd/MM/yyyy HH:mm' }}
                  </p>
                </a>
              }
            }
          </div>
        </div>
      }
    </div>
  `,
})
export class NotificationBellComponent implements OnInit, OnDestroy {
  readonly service = inject(NotificationService);
  private minuteur?: ReturnType<typeof setInterval>;

  readonly ic = { Bell };
  readonly ouvert = signal(false);
  readonly notifications = signal<NotificationItem[]>([]);
  readonly chargement = signal(false);

  ngOnInit(): void {
    this.service.rafraichirCompteur();
    this.minuteur = setInterval(() => this.service.rafraichirCompteur(), 30000);
  }

  ngOnDestroy(): void {
    clearInterval(this.minuteur);
  }

  basculer(): void {
    this.ouvert.update((v) => !v);
    if (this.ouvert()) this.charger();
  }

  charger(): void {
    this.chargement.set(true);
    this.service.liste().subscribe({
      next: (p) => {
        this.notifications.set(p.data);
        this.chargement.set(false);
      },
      error: () => this.chargement.set(false),
    });
  }

  clicNotification(n: NotificationItem): void {
    this.ouvert.set(false);
    if (n.lu_le) return;

    this.service.marquerLue(n.id).subscribe(() => {
      this.service.rafraichirCompteur();
      this.notifications.update((liste) =>
        liste.map((x) => (x.id === n.id ? { ...x, lu_le: new Date().toISOString() } : x)),
      );
    });
  }

  toutMarquerLu(): void {
    this.service.toutMarquerLu().subscribe(() => {
      this.service.nonLues.set(0);
      this.notifications.update((liste) =>
        liste.map((n) => ({ ...n, lu_le: n.lu_le ?? new Date().toISOString() })),
      );
    });
  }
}
