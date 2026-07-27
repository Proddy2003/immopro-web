import { Component, computed, inject, signal } from '@angular/core';
import { RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { AuthService } from '../core/services/auth.service';
import { ThemeService } from '../core/services/theme.service';
import { NotificationBellComponent } from '../shared/ui/notification-bell.component';
import {
  LucideAngularModule,
  Menu, Search, Moon, Sun, House, X, LogOut,
  LayoutDashboard, Building2, Users, CreditCard, Calendar, FileText,
} from 'lucide-angular';

@Component({
  selector: 'app-main-layout',
  standalone: true,
  imports: [RouterOutlet, RouterLink, RouterLinkActive, LucideAngularModule, NotificationBellComponent],
  template: `
    <!-- ============ NAVBAR ============ -->
    <header class="sticky top-0 z-40 bg-white border-b border-slate-200">
      <div class="flex items-center gap-4 px-4 lg:px-8 h-16">
        <!-- Bouton ☰ -->
        <button
          (click)="menuOuvert.set(!menuOuvert())"
          class="p-2 rounded-lg hover:bg-primary-soft text-ink transition-colors"
          aria-label="Menu"
        >
          <lucide-icon [img]="icons.Menu" [size]="22" />
        </button>

        <!-- Logo -->
        <a routerLink="/" class="flex items-center gap-2 mr-4">
          <img src="/images/logo1.png" alt="ImmoPro" class="w-10 h-10 object-contain" />
          <span class="text-lg font-extrabold text-primary-dark hidden sm:block">ImmoPro</span>
        </a>

        <!-- Navigation centrale (desktop) -->
        <nav class="hidden lg:flex items-center gap-1 flex-1">
          <a
            routerLink="/admin/dashboard"
            routerLinkActive="bg-primary text-white"
            class="px-4 py-2 rounded-full text-sm font-semibold text-muted
                    hover:bg-primary-soft hover:text-primary transition-colors"
          >
            Dashboard
          </a>
          <a
            routerLink="/admin/biens"
            routerLinkActive="bg-primary text-white"
            class="px-4 py-2 rounded-full text-sm font-semibold text-muted
                    hover:bg-primary-soft hover:text-primary transition-colors"
          >
            Biens
          </a>
          <a
            routerLink="/admin/utilisateurs"
            routerLinkActive="bg-primary text-white"
            class="px-4 py-2 rounded-full text-sm font-semibold text-muted
                    hover:bg-primary-soft hover:text-primary transition-colors"
          >
            Utilisateurs
          </a>
          <a
            routerLink="/admin/visites"
            routerLinkActive="bg-primary text-white"
            class="px-4 py-2 rounded-full text-sm font-semibold text-muted
                    hover:bg-primary-soft hover:text-primary transition-colors"
          >
            Visites
          </a>
          <a
            routerLink="/admin/transactions"
            routerLinkActive="bg-primary text-white"
            class="px-4 py-2 rounded-full text-sm font-semibold text-muted
          hover:bg-primary-soft hover:text-primary transition-colors"
          >
            Transactions
          </a>
          <a
            routerLink="/admin/contrats"
            routerLinkActive="bg-primary text-white"
            class="px-4 py-2 rounded-full text-sm font-semibold text-muted
          hover:bg-primary-soft hover:text-primary transition-colors"
          >
            Contrats
          </a>
        </nav>

        <div class="flex-1 lg:hidden"></div>

        <!-- Recherche (desktop) -->
        <div
          class="hidden md:flex items-center gap-2 bg-surface border border-slate-200
                    rounded-full px-4 py-2 w-64"
        >
          <lucide-icon [img]="icons.Search" [size]="16" class="text-muted" />
          <input
            type="text"
            placeholder="Rechercher un bien, un client…"
            class="bg-transparent outline-none text-sm w-full placeholder:text-muted"
          />
        </div>

        <!-- Actions -->
        <ui-notification-bell />

        <!-- Mode sombre / clair -->
        <button
          (click)="theme.basculer()"
          class="p-2 rounded-lg hover:bg-primary-soft text-ink transition-colors hidden sm:block"
          [attr.aria-label]="theme.sombre() ? 'Mode clair' : 'Mode sombre'"
        >
          <lucide-icon [img]="theme.sombre() ? icons.Sun : icons.Moon" [size]="20" />
        </button>

        <!-- Profil + Déconnexion -->
        <div class="flex items-center gap-2 pl-2 border-l border-slate-200">
          <span
            class="w-9 h-9 rounded-full bg-primary-soft text-primary font-bold
                       grid place-items-center text-sm"
            >{{ initiales() }}</span
          >
          <div class="hidden xl:block leading-tight">
            <p class="text-sm font-bold text-ink">{{ auth.user()?.name }}</p>
            <p class="text-xs text-muted capitalize">{{ auth.user()?.role }}</p>
          </div>
          <button
            (click)="auth.logout()"
            title="Se déconnecter"
            class="p-2 rounded-lg hover:bg-danger/10 hover:text-danger
                         text-muted transition-colors"
          >
            <lucide-icon [img]="icons.LogOut" [size]="18" />
          </button>
        </div>
      </div>
    </header>

    <!-- ============ PANNEAU LATÉRAL (☰) ============ -->
    @if (menuOuvert()) {
      <div
        class="fixed inset-0 z-50 bg-primary-dark/30 backdrop-blur-sm"
        (click)="menuOuvert.set(false)"
      >
        <aside
          class="w-72 h-full bg-white shadow-card-hover p-5 flex flex-col gap-1
                      animate-[glisser_.25s_ease]"
          (click)="$event.stopPropagation()"
        >
          <div class="flex items-center justify-between mb-4">
            <span class="font-extrabold text-primary-dark">Navigation</span>
            <button
              (click)="menuOuvert.set(false)"
              class="p-2 rounded-lg hover:bg-primary-soft transition-colors"
            >
              <lucide-icon [img]="icons.X" [size]="18" />
            </button>
          </div>

          @for (item of liens; track item.label) {
            @if (item.lien) {
              <a
                [routerLink]="item.lien"
                routerLinkActive="bg-primary text-white"
                (click)="menuOuvert.set(false)"
                class="flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-semibold
                        text-muted hover:bg-primary-soft hover:text-primary transition-colors"
              >
                <lucide-icon [img]="item.icone" [size]="18" />
                {{ item.label }}
              </a>
            } @else {
              <a
                class="flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-semibold
                        text-muted/60 cursor-default"
              >
                <lucide-icon [img]="item.icone" [size]="18" />
                {{ item.label }}
                <span class="ml-auto text-[10px] uppercase tracking-wide opacity-60">bientôt</span>
              </a>
            }
          }

          <!-- Déconnexion en bas du panneau -->
          <div class="mt-auto pt-4 border-t border-surface">
            <button
              (click)="auth.logout()"
              class="w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm
                           font-semibold text-muted hover:bg-danger/10 hover:text-danger
                           transition-colors"
            >
              <lucide-icon [img]="icons.LogOut" [size]="18" />
              Se déconnecter
            </button>
          </div>
        </aside>
      </div>
    }

    <!-- ============ CONTENU ============ -->
    <main class="px-4 lg:px-8 py-6 max-w-[1400px] mx-auto">
      <router-outlet />
    </main>
  `,
  styles: [
    `
      @keyframes glisser {
        from {
          transform: translateX(-100%);
        }
        to {
          transform: translateX(0);
        }
      }
    `,
  ],
})
export class MainLayoutComponent {
  readonly auth = inject(AuthService);
  readonly theme = inject(ThemeService);
  readonly menuOuvert = signal(false);
  readonly icons = { Menu, Search, Moon, Sun, House, X, LogOut };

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
    { label: 'Dashboard', icone: LayoutDashboard, lien: '/admin/dashboard' },
    { label: 'Biens', icone: Building2, lien: '/admin/biens' },
    { label: 'Utilisateurs', icone: Users, lien: '/admin/utilisateurs' },
    { label: 'Visites', icone: Calendar, lien: '/admin/visites' },
    { label: 'Transactions', icone: CreditCard, lien: null },
    { label: 'Contrats', icone: FileText, lien: '/admin/contrats' },
  ];
}
