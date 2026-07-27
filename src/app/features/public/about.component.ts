import { Component, OnDestroy, OnInit, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { PublicService } from './public.service';
import {
  LucideAngularModule,
  Building2,
  Users,
  MapPin,
  HeartHandshake,
  ShieldCheck,
  Sparkles,
  ArrowRight,
} from 'lucide-angular';

/** Page publique « À propos ». */
@Component({
  selector: 'app-about',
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
          <lucide-icon [img]="ic.Sparkles" [size]="12" /> Notre histoire
        </span>
        <h1 class="text-3xl lg:text-5xl font-extrabold mb-4">À propos d'ImmoPro</h1>
        <p class="text-lg text-blue-100 max-w-2xl mx-auto">
          La plateforme immobilière de référence à Dakar, pensée pour simplifier la vie des
          acheteurs, locataires, propriétaires et agents.
        </p>
      </div>
    </section>

    <div class="max-w-[1200px] mx-auto px-4 lg:px-6 -mt-14 relative z-10">
      <!-- ---- Chiffres clés (données réelles) ---- -->
      @if (stats(); as s) {
        <div
          class="bg-white rounded-2xl shadow-card-hover p-6 mb-16 grid grid-cols-2 sm:grid-cols-4
                 gap-4 text-center animate-[apparaitre_.3s_ease_both]"
        >
          <div>
            <p class="text-2xl font-extrabold text-primary">{{ s.biens }}</p>
            <p class="text-xs font-semibold text-muted mt-1">Biens disponibles</p>
          </div>
          <div>
            <p class="text-2xl font-extrabold text-primary">{{ s.quartiers }}</p>
            <p class="text-xs font-semibold text-muted mt-1">Quartiers couverts</p>
          </div>
          <div>
            <p class="text-2xl font-extrabold text-primary">{{ s.ventes }}</p>
            <p class="text-xs font-semibold text-muted mt-1">Biens à vendre</p>
          </div>
          <div>
            <p class="text-2xl font-extrabold text-primary">{{ s.locations }}</p>
            <p class="text-xs font-semibold text-muted mt-1">Biens à louer</p>
          </div>
        </div>
      }

      <!-- ---- Mission ---- -->
      <section class="grid md:grid-cols-2 gap-10 items-center mb-16">
        <div>
          <span
            class="inline-block px-3 py-1 rounded-full bg-primary-soft text-primary
                   text-xs font-bold uppercase tracking-wide mb-3"
          >
            Notre mission
          </span>
          <h2 class="text-2xl font-extrabold text-ink mb-4">
            Simplifier chaque étape de votre projet immobilier
          </h2>
          <p class="text-sm text-muted leading-relaxed mb-3">
            ImmoPro connecte celles et ceux qui cherchent un bien à Dakar avec les propriétaires et
            agents qui les proposent. Notre objectif : rendre chaque étape — recherche, visite,
            transaction — simple, transparente et rapide.
          </p>
          <p class="text-sm text-muted leading-relaxed">
            Que vous achetiez, louiez, vendiez ou gériez un bien pour un tiers, ImmoPro vous donne
            les outils pour suivre chaque dossier en temps réel depuis un seul endroit.
          </p>
        </div>
        <div class="grid grid-cols-2 gap-4">
          <div
            class="bg-white rounded-2xl shadow-card hover:shadow-card-hover hover:-translate-y-1
                   transition-all p-6 text-center"
          >
            <span
              class="w-12 h-12 rounded-xl bg-primary-soft text-primary grid place-items-center mx-auto mb-3"
            >
              <lucide-icon [img]="ic.Building2" [size]="22" />
            </span>
            <p class="text-sm font-bold text-ink">Des biens vérifiés</p>
          </div>
          <div
            class="bg-white rounded-2xl shadow-card hover:shadow-card-hover hover:-translate-y-1
                   transition-all p-6 text-center"
          >
            <span
              class="w-12 h-12 rounded-xl bg-success/10 text-success grid place-items-center mx-auto mb-3"
            >
              <lucide-icon [img]="ic.MapPin" [size]="22" />
            </span>
            <p class="text-sm font-bold text-ink">Ancrés à Dakar</p>
          </div>
          <div
            class="bg-white rounded-2xl shadow-card hover:shadow-card-hover hover:-translate-y-1
                   transition-all p-6 text-center"
          >
            <span
              class="w-12 h-12 rounded-xl bg-warning/10 text-warning grid place-items-center mx-auto mb-3"
            >
              <lucide-icon [img]="ic.Users" [size]="22" />
            </span>
            <p class="text-sm font-bold text-ink">Des agents à l'écoute</p>
          </div>
          <div
            class="bg-white rounded-2xl shadow-card hover:shadow-card-hover hover:-translate-y-1
                   transition-all p-6 text-center"
          >
            <span
              class="w-12 h-12 rounded-xl bg-purple-100 text-purple-600 grid place-items-center mx-auto mb-3"
            >
              <lucide-icon [img]="ic.HeartHandshake" [size]="22" />
            </span>
            <p class="text-sm font-bold text-ink">Un suivi de confiance</p>
          </div>
        </div>
      </section>

      <!-- ---- Nos valeurs ---- -->
      <section class="mb-16">
        <div class="text-center mb-10">
          <span
            class="inline-block px-3 py-1 rounded-full bg-success/10 text-success
                   text-xs font-bold uppercase tracking-wide mb-3"
          >
            Nos valeurs
          </span>
          <h2 class="text-2xl lg:text-3xl font-extrabold text-ink">Ce qui nous guide au quotidien</h2>
        </div>
        <div class="grid sm:grid-cols-3 gap-5">
          <div class="bg-white rounded-2xl shadow-card p-6">
            <span class="w-11 h-11 rounded-xl bg-primary-soft text-primary grid place-items-center mb-4">
              <lucide-icon [img]="ic.ShieldCheck" [size]="20" />
            </span>
            <p class="font-bold text-ink mb-1.5">Transparence</p>
            <p class="text-sm text-muted leading-relaxed">
              Des annonces claires, des prix affichés et un suivi visible à chaque étape.
            </p>
          </div>
          <div class="bg-white rounded-2xl shadow-card p-6">
            <span class="w-11 h-11 rounded-xl bg-success/10 text-success grid place-items-center mb-4">
              <lucide-icon [img]="ic.HeartHandshake" [size]="20" />
            </span>
            <p class="font-bold text-ink mb-1.5">Proximité</p>
            <p class="text-sm text-muted leading-relaxed">
              Des agents locaux qui connaissent les quartiers de Dakar mieux que personne.
            </p>
          </div>
          <div class="bg-white rounded-2xl shadow-card p-6">
            <span class="w-11 h-11 rounded-xl bg-warning/10 text-warning grid place-items-center mb-4">
              <lucide-icon [img]="ic.Users" [size]="20" />
            </span>
            <p class="font-bold text-ink mb-1.5">Écoute</p>
            <p class="text-sm text-muted leading-relaxed">
              Chaque profil — client, propriétaire, agent — a des outils pensés pour lui.
            </p>
          </div>
        </div>
      </section>

      <!-- ---- CTA ---- -->
      <section class="pb-16">
        <div
          class="relative overflow-hidden bg-gradient-to-br from-primary to-primary-dark
                 rounded-[2rem] p-10 lg:p-14 text-center text-white"
        >
          <div class="absolute -top-16 -right-16 w-56 h-56 bg-white/10 rounded-full blur-2xl"></div>
          <div class="absolute -bottom-16 -left-16 w-56 h-56 bg-white/10 rounded-full blur-2xl"></div>
          <div class="relative">
            <h2 class="text-2xl lg:text-3xl font-extrabold mb-3">Envie de nous rejoindre ?</h2>
            <p class="text-blue-100 mb-7 max-w-xl mx-auto">
              Que vous cherchiez un bien ou souhaitiez en confier un, ImmoPro vous accompagne.
            </p>
            <div class="flex flex-wrap items-center justify-center gap-3">
              <a
                routerLink="/biens"
                class="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-white text-primary
                        font-bold text-sm shadow-card-hover hover:-translate-y-0.5 transition-all"
              >
                Explorer nos biens <lucide-icon [img]="ic.ArrowRight" [size]="16" />
              </a>
              <a
                routerLink="/contact"
                class="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-white/10
                        text-white font-bold text-sm border border-white/30
                        hover:bg-white/20 transition-all"
              >
                Nous contacter
              </a>
            </div>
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
export class AboutComponent implements OnInit, OnDestroy {
  private service = inject(PublicService);

  readonly ic = { Building2, Users, MapPin, HeartHandshake, ShieldCheck, Sparkles, ArrowRight };
  readonly stats = signal<{ biens: number; quartiers: number; ventes: number; locations: number } | null>(
    null,
  );

  readonly images = [
    '/images/maison3.avif',
    '/images/alexander-andrews-A3DPhhAL6Zg-unsplash.jpg',
    '/images/image7.webp',
    '/images/login2.webp',
  ];
  readonly imageActive = signal(0);
  private minuteur?: ReturnType<typeof setInterval>;

  ngOnInit(): void {
    this.service.home().subscribe((d) => this.stats.set(d.stats));
    this.minuteur = setInterval(() => {
      this.imageActive.update((i) => (i + 1) % this.images.length);
    }, 5000);
  }

  ngOnDestroy(): void {
    clearInterval(this.minuteur);
  }
}
