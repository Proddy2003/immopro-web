import { Component, OnDestroy, OnInit, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { AuthService } from '../../core/services/auth.service';
import {
  LucideAngularModule,
  ShieldCheck,
  TrendingUp,
  Users,
  Home,
  ArrowRight,
  Handshake,
  FileEdit,
  CalendarCheck,
  Wallet,
} from 'lucide-angular';

/** Page publique « Confier mon bien » — incite les propriétaires à s'inscrire. */
@Component({
  selector: 'app-confier-bien',
  standalone: true,
  imports: [RouterLink, LucideAngularModule],
  template: `
    <!-- ---- En-tête ---- -->
    <section class="relative text-white overflow-hidden">
      @for (img of images; track img; let i = $index) {
        <div
          class="absolute inset-0 bg-cover bg-center transition-opacity duration-1000"
          [style.background-image]="'url(' + img + ')'"
          [style.opacity]="i === imageActive() ? 1 : 0"
        ></div>
      }
      <div class="absolute inset-0 bg-gradient-to-br from-primary-dark/90 to-primary/80"></div>
      <div class="absolute -top-20 -right-16 w-72 h-72 bg-white/10 rounded-full blur-3xl"></div>
      <div class="absolute -bottom-24 -left-16 w-72 h-72 bg-blue-400/10 rounded-full blur-3xl"></div>
      <div class="relative max-w-[1200px] mx-auto px-4 lg:px-6 pt-16 pb-24 text-center">
        <span
          class="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/15
                 text-xs font-bold uppercase tracking-wide mb-3"
        >
          <lucide-icon [img]="ic.Handshake" [size]="12" /> Espace propriétaire
        </span>
        <h1 class="text-3xl lg:text-5xl font-extrabold mb-4">Confiez-nous votre bien</h1>
        <p class="text-lg text-blue-100 max-w-2xl mx-auto">
          Vendez ou louez plus vite, sans les tracas : nos agents s'occupent des visites, du suivi
          des dossiers et des paiements pour vous.
        </p>
      </div>
    </section>

    <div class="max-w-[1200px] mx-auto px-4 lg:px-6 -mt-14 relative z-10">
      <!-- ---- Atouts ---- -->
      <section class="grid sm:grid-cols-3 gap-5 mb-16">
        <div
          class="bg-white rounded-2xl shadow-card-hover hover:-translate-y-1 transition-all
                 p-6 text-center animate-[apparaitre_.3s_ease_both]"
        >
          <span
            class="w-12 h-12 rounded-xl bg-primary-soft text-primary grid place-items-center mx-auto mb-3"
          >
            <lucide-icon [img]="ic.TrendingUp" [size]="22" />
          </span>
          <p class="font-bold text-ink mb-1">Plus de visibilité</p>
          <p class="text-sm text-muted">
            Votre bien est mis en avant auprès de centaines d'acheteurs et locataires actifs.
          </p>
        </div>
        <div
          class="bg-white rounded-2xl shadow-card-hover hover:-translate-y-1 transition-all
                 p-6 text-center animate-[apparaitre_.3s_ease_.05s_both]"
        >
          <span
            class="w-12 h-12 rounded-xl bg-success/10 text-success grid place-items-center mx-auto mb-3"
          >
            <lucide-icon [img]="ic.Users" [size]="22" />
          </span>
          <p class="font-bold text-ink mb-1">Des agents dédiés</p>
          <p class="text-sm text-muted">
            Nos agents gèrent les demandes de visite et le suivi des clients à votre place.
          </p>
        </div>
        <div
          class="bg-white rounded-2xl shadow-card-hover hover:-translate-y-1 transition-all
                 p-6 text-center animate-[apparaitre_.3s_ease_.1s_both]"
        >
          <span
            class="w-12 h-12 rounded-xl bg-warning/10 text-warning grid place-items-center mx-auto mb-3"
          >
            <lucide-icon [img]="ic.ShieldCheck" [size]="22" />
          </span>
          <p class="font-bold text-ink mb-1">Paiements suivis</p>
          <p class="text-sm text-muted">
            Suivez en temps réel les transactions liées à votre bien depuis votre espace.
          </p>
        </div>
      </section>

      <!-- ---- Comment ça marche ---- -->
      <section class="mb-16">
        <div class="text-center mb-12">
          <span
            class="inline-block px-3 py-1 rounded-full bg-primary-soft text-primary
                   text-xs font-bold uppercase tracking-wide mb-3"
          >
            Le parcours propriétaire
          </span>
          <h2 class="text-2xl lg:text-3xl font-extrabold text-ink">Trois étapes, c'est tout</h2>
        </div>
        <div class="grid sm:grid-cols-3 gap-8 relative">
          <div
            class="hidden sm:block absolute top-7 left-[16.5%] right-[16.5%] h-0.5
                   bg-gradient-to-r from-primary-soft via-primary to-primary-soft"
          ></div>
          <div class="relative text-center flex flex-col items-center">
            <span
              class="w-14 h-14 rounded-2xl bg-primary text-white grid place-items-center
                     shadow-card-hover mb-4 relative z-10"
            >
              <lucide-icon [img]="ic.FileEdit" [size]="24" />
            </span>
            <span class="text-xs font-bold text-primary mb-1">Étape 1</span>
            <p class="font-bold text-ink mb-1.5">Déposez votre bien</p>
            <p class="text-sm text-muted leading-relaxed max-w-[220px]">
              Créez votre compte propriétaire et renseignez les informations de votre bien.
            </p>
          </div>
          <div class="relative text-center flex flex-col items-center">
            <span
              class="w-14 h-14 rounded-2xl bg-primary text-white grid place-items-center
                     shadow-card-hover mb-4 relative z-10"
            >
              <lucide-icon [img]="ic.CalendarCheck" [size]="24" />
            </span>
            <span class="text-xs font-bold text-primary mb-1">Étape 2</span>
            <p class="font-bold text-ink mb-1.5">Recevez des visites</p>
            <p class="text-sm text-muted leading-relaxed max-w-[220px]">
              Un agent organise les visites avec les clients intéressés, à votre place.
            </p>
          </div>
          <div class="relative text-center flex flex-col items-center">
            <span
              class="w-14 h-14 rounded-2xl bg-primary text-white grid place-items-center
                     shadow-card-hover mb-4 relative z-10"
            >
              <lucide-icon [img]="ic.Wallet" [size]="24" />
            </span>
            <span class="text-xs font-bold text-primary mb-1">Étape 3</span>
            <p class="font-bold text-ink mb-1.5">Suivez vos paiements</p>
            <p class="text-sm text-muted leading-relaxed max-w-[220px]">
              Consultez en temps réel les transactions liées à votre bien depuis votre espace.
            </p>
          </div>
        </div>
      </section>

      <!-- ---- CTA adaptatif ---- -->
      <section class="pb-16">
        <div
          class="relative overflow-hidden bg-gradient-to-br from-primary to-primary-dark
                 rounded-[2rem] p-10 lg:p-14 text-center text-white"
        >
          <div class="absolute -top-16 -right-16 w-56 h-56 bg-white/10 rounded-full blur-2xl"></div>
          <div class="absolute -bottom-16 -left-16 w-56 h-56 bg-white/10 rounded-full blur-2xl"></div>
          <div class="relative">
            @if (auth.role() === 'proprietaire') {
              <span
                class="inline-flex w-14 h-14 rounded-2xl bg-white/15 items-center justify-center mb-4"
              >
                <lucide-icon [img]="ic.Home" [size]="24" />
              </span>
              <p class="font-extrabold text-xl mb-2">Vous avez déjà un espace propriétaire</p>
              <p class="text-blue-100 mb-7">Déposez un nouveau bien en quelques minutes.</p>
              <a
                routerLink="/proprietaire/biens/nouveau"
                class="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-white text-primary
                       font-bold text-sm shadow-card-hover hover:-translate-y-0.5 transition-all"
              >
                Déposer un bien <lucide-icon [img]="ic.ArrowRight" [size]="16" />
              </a>
            } @else if (auth.isLoggedIn()) {
              <p class="font-extrabold text-xl mb-2">Cette offre est réservée aux propriétaires</p>
              <p class="text-blue-100">
                Contactez-nous si vous souhaitez confier un bien avec votre compte actuel.
              </p>
            } @else {
              <p class="font-extrabold text-xl mb-2">Prêt à démarrer ?</p>
              <p class="text-blue-100 mb-7">
                Créez votre compte propriétaire gratuitement, ça ne prend qu'une minute.
              </p>
              <a
                [routerLink]="['/register']"
                [queryParams]="{ role: 'proprietaire' }"
                class="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-white text-primary
                       font-bold text-sm shadow-card-hover hover:-translate-y-0.5 transition-all"
              >
                Devenir propriétaire partenaire <lucide-icon [img]="ic.ArrowRight" [size]="16" />
              </a>
            }
          </div>
        </div>
      </section>
    </div>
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
export class ConfierBienComponent implements OnInit, OnDestroy {
  readonly auth = inject(AuthService);
  readonly ic = {
    ShieldCheck, TrendingUp, Users, Home, ArrowRight,
    Handshake, FileEdit, CalendarCheck, Wallet,
  };

  readonly images = [
    '/images/alexander-andrews-A3DPhhAL6Zg-unsplash.jpg',
    '/images/maison.webp',
    '/images/image7.webp',
    '/images/abby-rurenko-uOYak90r4L0-unsplash.jpg',
  ];
  readonly imageActive = signal(0);
  private minuteur?: ReturnType<typeof setInterval>;

  ngOnInit(): void {
    this.minuteur = setInterval(() => {
      this.imageActive.update((i) => (i + 1) % this.images.length);
    }, 5000);
  }

  ngOnDestroy(): void {
    clearInterval(this.minuteur);
  }
}
