import { Component, computed, inject, signal } from '@angular/core';
import { RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { ThemeService } from '../core/services/theme.service';
import { AuthService } from '../core/services/auth.service';
import { NotificationBellComponent } from '../shared/ui/notification-bell.component';
import {
  LucideAngularModule,
  Menu, X, LogIn, UserPlus,
  Home, Tag, Key, Handshake, Info, Mail,
  Phone, MapPin, Clock,
} from 'lucide-angular';

@Component({
  selector: 'app-public-layout',
  standalone: true,
  imports: [RouterOutlet, RouterLink, RouterLinkActive, LucideAngularModule, NotificationBellComponent],
  template: `
    <!-- ============ NAVBAR PUBLIQUE ============ -->
        <header class="sticky top-0 z-40 bg-white/85 backdrop-blur-md shadow-[0_1px_0_0_rgba(15,23,42,0.06)]">
          <div class="max-w-[1200px] mx-auto grid grid-cols-[1fr_auto_1fr] items-center
                  gap-4 px-4 lg:px-6 h-[68px]">
            <!-- Logo (colonne gauche) -->
            <a routerLink="/accueil" class="group flex items-center gap-2.5 justify-self-start">
              <span class="w-11 h-11 rounded-2xl bg-primary-soft grid place-items-center
                           shadow-card group-hover:scale-105 transition-transform">
                <img src="/images/logo1.png" alt="ImmoPro" class="w-8 h-8 object-contain" />
              </span>
              <span class="text-xl font-extrabold text-primary-dark tracking-tight">ImmoPro</span>
            </a>

            <!-- Navigation (colonne centrale) -->
            <nav class="hidden lg:flex items-center gap-1 justify-self-center bg-surface/70
                        rounded-full p-1 border border-slate-200/70">
              <a routerLink="/accueil" routerLinkActive="bg-white text-primary shadow-card"
                 [routerLinkActiveOptions]="{ exact: true }"
                 class="px-4 py-2 rounded-full text-sm font-semibold text-muted
                    hover:text-primary transition-all">
                Accueil
              </a>
              <a [routerLink]="['/biens']" [queryParams]="{ transaction: 'vente' }"
                 class="px-4 py-2 rounded-full text-sm font-semibold text-muted
                    hover:text-primary transition-all">
                Acheter
              </a>
              <a [routerLink]="['/biens']" [queryParams]="{ transaction: 'location' }"
                 class="px-4 py-2 rounded-full text-sm font-semibold text-muted
                    hover:text-primary transition-all">
                Louer
              </a>
              <a routerLink="/confier-mon-bien" routerLinkActive="bg-white text-primary shadow-card"
                 class="px-4 py-2 rounded-full text-sm font-semibold text-muted
                    hover:text-primary transition-all">
                Confier mon bien
              </a>
              <a routerLink="/a-propos" routerLinkActive="bg-white text-primary shadow-card"
                 class="px-4 py-2 rounded-full text-sm font-semibold text-muted
                    hover:text-primary transition-all">
                À propos
              </a>
              <a routerLink="/contact" routerLinkActive="bg-white text-primary shadow-card"
                 class="px-4 py-2 rounded-full text-sm font-semibold text-muted
                    hover:text-primary transition-all">
                Contact
              </a>
            </nav>

            <!-- Actions (colonne droite) -->
            <div class="flex items-center gap-2 justify-self-end">
              @if (auth.isLoggedIn()) {
                <ui-notification-bell />
                <a [routerLink]="lienCompte()"
                   class="hidden sm:flex items-center gap-2 px-5 py-2.5 rounded-full bg-primary text-white
                      text-sm font-semibold shadow-card hover:bg-primary-dark hover:shadow-card-hover
                      hover:-translate-y-0.5 transition-all">
                  Mon compte
                </a>
              } @else {
                <a routerLink="/register"
                   class="hidden sm:flex items-center gap-2 px-4 py-2.5 rounded-full text-primary
                      text-sm font-semibold hover:bg-primary-soft transition-colors">
                  <lucide-icon [img]="ic.UserPlus" [size]="16" />
                  S'inscrire
                </a>
                <a routerLink="/login"
                   class="flex items-center gap-2 px-5 py-2.5 rounded-full bg-primary text-white
                      text-sm font-semibold shadow-card hover:bg-primary-dark hover:shadow-card-hover
                      hover:-translate-y-0.5 transition-all">
                  <lucide-icon [img]="ic.LogIn" [size]="16" />
                  <span class="hidden sm:inline">Se connecter</span>
                </a>
              }

              <!-- Menu burger (mobile) -->
              <button (click)="menuMobile.set(!menuMobile())"
                      class="lg:hidden p-2 rounded-lg hover:bg-primary-soft text-ink transition-colors">
                <lucide-icon [img]="menuMobile() ? ic.X : ic.Menu" [size]="22" />
              </button>
            </div>
          </div>

          <!-- Menu mobile déroulant -->
          @if (menuMobile()) {
            <nav class="lg:hidden border-t border-slate-200 bg-white px-4 py-3 flex flex-col gap-1
                        animate-[deroule_.2s_ease]">
              <a routerLink="/accueil" (click)="menuMobile.set(false)"
                 class="flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-sm font-semibold text-muted
                    hover:bg-primary-soft hover:text-primary transition-colors">
                <lucide-icon [img]="ic.Home" [size]="16" /> Accueil</a>
              <a [routerLink]="['/biens']" [queryParams]="{ transaction: 'vente' }"
                 (click)="menuMobile.set(false)"
                 class="flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-sm font-semibold text-muted
                    hover:bg-primary-soft hover:text-primary transition-colors">
                <lucide-icon [img]="ic.Tag" [size]="16" /> Acheter</a>
              <a [routerLink]="['/biens']" [queryParams]="{ transaction: 'location' }"
                 (click)="menuMobile.set(false)"
                 class="flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-sm font-semibold text-muted
                    hover:bg-primary-soft hover:text-primary transition-colors">
                <lucide-icon [img]="ic.Key" [size]="16" /> Louer</a>
              <a routerLink="/confier-mon-bien" (click)="menuMobile.set(false)"
                 class="flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-sm font-semibold text-muted
                    hover:bg-primary-soft hover:text-primary transition-colors">
                <lucide-icon [img]="ic.Handshake" [size]="16" /> Confier mon bien</a>
              <a routerLink="/a-propos" (click)="menuMobile.set(false)"
                 class="flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-sm font-semibold text-muted
                    hover:bg-primary-soft hover:text-primary transition-colors">
                <lucide-icon [img]="ic.Info" [size]="16" /> À propos</a>
              <a routerLink="/contact" (click)="menuMobile.set(false)"
                 class="flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-sm font-semibold text-muted
                    hover:bg-primary-soft hover:text-primary transition-colors">
                <lucide-icon [img]="ic.Mail" [size]="16" /> Contact</a>

              <div class="border-t border-surface mt-2 pt-2">
                @if (auth.isLoggedIn()) {
                  <a [routerLink]="lienCompte()" (click)="menuMobile.set(false)"
                     class="block px-3 py-2.5 rounded-xl text-sm font-semibold text-primary
                        hover:bg-primary-soft transition-colors">Mon compte</a>
                } @else {
                  <a routerLink="/register" (click)="menuMobile.set(false)"
                     class="block px-3 py-2.5 rounded-xl text-sm font-semibold text-muted
                        hover:bg-primary-soft hover:text-primary transition-colors">S'inscrire</a>
                  <a routerLink="/login" (click)="menuMobile.set(false)"
                     class="block px-3 py-2.5 rounded-xl text-sm font-semibold text-primary
                        hover:bg-primary-soft transition-colors">Se connecter</a>
                }
              </div>
            </nav>
          }
        </header>

    <!-- ============ CONTENU ============ -->
    <main>
      <router-outlet />
    </main>

    <!-- ============ FOOTER ============ -->
    <footer class="relative bg-primary-dark text-white/75 mt-16 overflow-hidden">
      <!-- Halo décoratif -->
      <div class="absolute -top-24 -right-24 w-72 h-72 bg-primary/30 rounded-full blur-3xl"></div>
      <div class="absolute -bottom-24 -left-24 w-72 h-72 bg-blue-400/10 rounded-full blur-3xl"></div>

      <div class="relative max-w-[1200px] mx-auto px-4 lg:px-6 pt-14 pb-10
                  grid sm:grid-cols-2 lg:grid-cols-4 gap-10">
        <div>
          <div class="flex items-center gap-2.5 mb-4">
            <span class="w-10 h-10 rounded-xl bg-white/10 grid place-items-center">
              <img src="/images/logo1.png" alt="ImmoPro" class="w-7 h-7 object-contain" />
            </span>
            <span class="text-lg font-extrabold text-white">ImmoPro</span>
          </div>
          <p class="text-sm leading-relaxed">
            La plateforme immobilière de référence à Dakar. Trouvez, visitez et suivez votre bien
            idéal en quelques clics.
          </p>
        </div>

        <div>
          <h4 class="font-bold text-white mb-4 text-sm uppercase tracking-wide">Navigation</h4>
          <ul class="flex flex-col gap-2.5 text-sm">
            <li><a routerLink="/accueil" class="hover:text-white transition-colors">Accueil</a></li>
            <li><a [routerLink]="['/biens']" [queryParams]="{ transaction: 'vente' }"
                   class="hover:text-white transition-colors">Acheter</a></li>
            <li><a [routerLink]="['/biens']" [queryParams]="{ transaction: 'location' }"
                   class="hover:text-white transition-colors">Louer</a></li>
            <li><a routerLink="/confier-mon-bien" class="hover:text-white transition-colors">Confier mon bien</a></li>
          </ul>
        </div>

        <div>
          <h4 class="font-bold text-white mb-4 text-sm uppercase tracking-wide">Ressources</h4>
          <ul class="flex flex-col gap-2.5 text-sm">
            <li><a routerLink="/a-propos" class="hover:text-white transition-colors">À propos</a></li>
            <li><a routerLink="/contact" class="hover:text-white transition-colors">Contact</a></li>
            <li><a routerLink="/register" class="hover:text-white transition-colors">Créer un compte</a></li>
            <li><a routerLink="/login" class="hover:text-white transition-colors">Espace membre</a></li>
          </ul>
        </div>

        <div>
          <h4 class="font-bold text-white mb-4 text-sm uppercase tracking-wide">Contact</h4>
          <ul class="flex flex-col gap-3 text-sm">
            <li class="flex items-center gap-2.5">
              <span class="w-8 h-8 rounded-lg bg-white/10 grid place-items-center shrink-0">
                <lucide-icon [img]="ic.MapPin" [size]="14" />
              </span>
              Almadies, Dakar, Sénégal
            </li>
            <li class="flex items-center gap-2.5">
              <span class="w-8 h-8 rounded-lg bg-white/10 grid place-items-center shrink-0">
                <lucide-icon [img]="ic.Phone" [size]="14" />
              </span>
              +221 77 000 00 00
            </li>
            <li class="flex items-center gap-2.5">
              <span class="w-8 h-8 rounded-lg bg-white/10 grid place-items-center shrink-0">
                <lucide-icon [img]="ic.Mail" [size]="14" />
              </span>
              contact&#64;immopro.sn
            </li>
            <li class="flex items-center gap-2.5">
              <span class="w-8 h-8 rounded-lg bg-white/10 grid place-items-center shrink-0">
                <lucide-icon [img]="ic.Clock" [size]="14" />
              </span>
              Lun–Sam, 9h–19h
            </li>
          </ul>
        </div>
      </div>

      <div class="relative border-t border-white/10 py-5 text-center text-xs text-white/50">
        © 2026 ImmoPro. Tous droits réservés. Fait avec ❤️ à Dakar.
      </div>
    </footer>
  `,
  styles: [
    `
      @keyframes deroule {
        from { opacity: 0; transform: translateY(-8px); }
        to { opacity: 1; transform: translateY(0); }
      }
    `,
  ],
})
export class PublicLayoutComponent {
  readonly theme = inject(ThemeService);
  readonly auth = inject(AuthService);
  readonly ic = { Menu, X, LogIn, UserPlus, Home, Tag, Key, Handshake, Info, Mail, Phone, MapPin, Clock };
  readonly menuMobile = signal(false);

  readonly lienCompte = computed(() => {
    const routes: Record<string, string> = {
      admin: '/admin/dashboard',
      agent: '/agent/dashboard',
      proprietaire: '/proprietaire/dashboard',
      client: '/client/dashboard',
    };
    return routes[this.auth.role() ?? ''] ?? '/login';
  });
}
