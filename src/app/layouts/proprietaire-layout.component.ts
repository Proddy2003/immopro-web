import { Component, computed, inject, signal } from '@angular/core';
import { RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { AuthService } from '../core/services/auth.service';
import { ThemeService } from '../core/services/theme.service';
import { NotificationBellComponent } from '../shared/ui/notification-bell.component';
import {
  LucideAngularModule,
  Menu,
  Moon,
  Sun,
  LogOut,
  LayoutDashboard,
  Building2,
  Calendar,
  CreditCard,
  FileText,
} from 'lucide-angular';

@Component({
  selector: 'app-proprietaire-layout',
  standalone: true,
  imports: [RouterOutlet, RouterLink, RouterLinkActive, LucideAngularModule, NotificationBellComponent],
  template: `
    <header class="sticky top-0 z-40 bg-white border-b border-slate-200">
      <div class="flex items-center gap-4 px-4 lg:px-8 h-16">
        <a routerLink="/proprietaire" class="flex items-center gap-2 mr-4">
          <img src="/images/logo1.png" alt="ImmoPro" class="w-10 h-10 object-contain" />
          <span class="text-lg font-extrabold text-primary-dark hidden sm:block">ImmoPro</span>
        </a>

        <nav class="hidden lg:flex items-center gap-1 flex-1">
          @for (l of liens; track l.lien) {
            <a
              [routerLink]="l.lien"
              routerLinkActive="bg-primary text-white"
              [routerLinkActiveOptions]="{ exact: l.exact }"
              class="flex items-center gap-2 px-4 py-2 rounded-full text-sm font-semibold
                      text-muted hover:bg-primary-soft hover:text-primary transition-colors"
            >
              <lucide-icon [img]="l.icone" [size]="16" /> {{ l.label }}
            </a>
          }
        </nav>

        <div class="flex-1 lg:hidden"></div>

        <span class="px-3 py-1 rounded-full bg-purple-100 text-purple-600 text-xs font-bold">
          Espace Propriétaire
        </span>

        <ui-notification-bell />

        <button
          (click)="theme.basculer()"
          class="p-2 rounded-lg hover:bg-primary-soft text-ink transition-colors"
        >
          <lucide-icon [img]="theme.sombre() ? ic.Sun : ic.Moon" [size]="20" />
        </button>

        <div class="flex items-center gap-2 pl-2 border-l border-slate-200">
          <span
            class="w-9 h-9 rounded-full bg-primary-soft text-primary font-bold
                       grid place-items-center text-sm"
            >{{ initiales() }}</span
          >
          <div class="hidden xl:block leading-tight">
            <p class="text-sm font-bold text-ink">{{ auth.user()?.name }}</p>
            <p class="text-xs text-muted">Propriétaire</p>
          </div>
          <button
            (click)="auth.logout()"
            title="Se déconnecter"
            class="p-2 rounded-lg hover:bg-danger/10 hover:text-danger
                         text-muted transition-colors"
          >
            <lucide-icon [img]="ic.LogOut" [size]="18" />
          </button>
        </div>
      </div>
    </header>

    <main class="px-4 lg:px-8 py-6 max-w-[1400px] mx-auto">
      <router-outlet />
    </main>
  `,
})
export class ProprietaireLayoutComponent {
  readonly auth = inject(AuthService);
  readonly theme = inject(ThemeService);
  readonly ic = { Menu, Moon, Sun, LogOut };

  readonly initiales = computed(() => {
    const nom = this.auth.user()?.name ?? '';
    return nom
      .split(' ')
      .map((m) => m[0])
      .join('')
      .slice(0, 2)
      .toUpperCase();
  });

  readonly liens = [
    {
      label: 'Tableau de bord',
      icone: LayoutDashboard,
      lien: '/proprietaire/dashboard',
      exact: false,
    },
    { label: 'Mes biens', icone: Building2, lien: '/proprietaire/biens', exact: false },
    { label: 'Visites', icone: Calendar, lien: '/proprietaire/visites', exact: false },
    { label: 'Paiements', icone: CreditCard, lien: '/proprietaire/paiements', exact: false },
    { label: 'Contrats', icone: FileText, lien: '/proprietaire/contrats', exact: false },
  ];
}
