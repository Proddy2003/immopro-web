import { Component, OnDestroy, OnInit, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { ToastrService } from 'ngx-toastr';
import { PublicService } from './public.service';
import {
  LucideAngularModule,
  MapPin,
  Phone,
  Mail,
  Clock,
  MessageCircle,
  ArrowRight,
  Send,
  CheckCircle2,
} from 'lucide-angular';

/** Page publique « Contact ». */
@Component({
  selector: 'app-contact',
  standalone: true,
  imports: [FormsModule, RouterLink, LucideAngularModule],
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
          <lucide-icon [img]="ic.MessageCircle" [size]="12" /> Une question ?
        </span>
        <h1 class="text-3xl lg:text-5xl font-extrabold mb-4">Contactez-nous</h1>
        <p class="text-lg text-blue-100 max-w-2xl mx-auto">
          Une question sur un bien, votre compte ou nos services ? Notre équipe vous répond.
        </p>
      </div>
    </section>

    <div class="max-w-[1000px] mx-auto px-4 lg:px-6 -mt-14 relative z-10 pb-16">
      <div class="grid sm:grid-cols-2 lg:grid-cols-4 gap-5 mb-10">
        <a
          href="tel:+221770000000"
          class="bg-white rounded-2xl shadow-card-hover p-6 text-center
                 hover:-translate-y-1 transition-all animate-[apparaitre_.3s_ease_both]"
        >
          <span
            class="w-12 h-12 rounded-xl bg-primary-soft text-primary grid place-items-center mx-auto mb-3"
          >
            <lucide-icon [img]="ic.Phone" [size]="22" />
          </span>
          <p class="font-bold text-ink mb-1">Téléphone</p>
          <p class="text-sm text-muted">+221 77 000 00 00</p>
        </a>
        <a
          href="mailto:contact@immopro.sn"
          class="bg-white rounded-2xl shadow-card-hover p-6 text-center
                 hover:-translate-y-1 transition-all animate-[apparaitre_.3s_ease_.05s_both]"
        >
          <span
            class="w-12 h-12 rounded-xl bg-success/10 text-success grid place-items-center mx-auto mb-3"
          >
            <lucide-icon [img]="ic.Mail" [size]="22" />
          </span>
          <p class="font-bold text-ink mb-1">Email</p>
          <p class="text-sm text-muted">contact&#64;immopro.sn</p>
        </a>
        <div
          class="bg-white rounded-2xl shadow-card-hover p-6 text-center
                 hover:-translate-y-1 transition-all animate-[apparaitre_.3s_ease_.1s_both]"
        >
          <span
            class="w-12 h-12 rounded-xl bg-warning/10 text-warning grid place-items-center mx-auto mb-3"
          >
            <lucide-icon [img]="ic.MapPin" [size]="22" />
          </span>
          <p class="font-bold text-ink mb-1">Adresse</p>
          <p class="text-sm text-muted">Almadies, Dakar, Sénégal</p>
        </div>
        <div
          class="bg-white rounded-2xl shadow-card-hover p-6 text-center
                 hover:-translate-y-1 transition-all animate-[apparaitre_.3s_ease_.15s_both]"
        >
          <span
            class="w-12 h-12 rounded-xl bg-purple-100 text-purple-600 grid place-items-center mx-auto mb-3"
          >
            <lucide-icon [img]="ic.Clock" [size]="22" />
          </span>
          <p class="font-bold text-ink mb-1">Horaires</p>
          <p class="text-sm text-muted">Lun–Sam, 9h–19h</p>
        </div>
      </div>

      <div class="grid lg:grid-cols-[1fr_320px] gap-6 items-start">
        <!-- ---- Formulaire ---- -->
        <div class="bg-white rounded-2xl shadow-card p-6 lg:p-8">
          <h2 class="font-extrabold text-ink text-xl mb-1">Envoyez-nous un message</h2>
          <p class="text-sm text-muted mb-6">Nous vous répondons sous 24h ouvrées.</p>

          @if (envoye()) {
            <div class="bg-success/10 rounded-2xl p-8 text-center">
              <span
                class="w-14 h-14 rounded-2xl bg-success/15 text-success grid place-items-center mx-auto mb-3"
              >
                <lucide-icon [img]="ic.CheckCircle2" [size]="26" />
              </span>
              <p class="font-bold text-ink mb-1">Message envoyé !</p>
              <p class="text-sm text-muted mb-4">Merci, notre équipe revient vers vous rapidement.</p>
              <button
                (click)="envoye.set(false)"
                class="text-sm font-semibold text-primary hover:underline"
              >
                Envoyer un autre message
              </button>
            </div>
          } @else {
            @if (erreur()) {
              <div class="bg-danger/10 text-danger text-sm font-semibold rounded-xl px-4 py-3 mb-5">
                {{ erreur() }}
              </div>
            }

            <div class="grid sm:grid-cols-2 gap-4 mb-4">
              <div>
                <label class="lbl">Nom complet *</label>
                <input [(ngModel)]="f.nom" placeholder="Ex : Awa Diop" class="inp" />
              </div>
              <div>
                <label class="lbl">Adresse email *</label>
                <input type="email" [(ngModel)]="f.email" placeholder="vous@exemple.com" class="inp" />
              </div>
            </div>

            <label class="lbl">Sujet</label>
            <input [(ngModel)]="f.sujet" placeholder="Ex : Question sur une visite" class="inp mb-4" />

            <label class="lbl">Message *</label>
            <textarea
              [(ngModel)]="f.message"
              rows="5"
              placeholder="Écrivez votre message ici…"
              class="inp resize-none mb-6"
            ></textarea>

            <button
              (click)="envoyer()"
              [disabled]="chargement() || !valide()"
              class="w-full py-3 rounded-xl bg-primary text-white font-bold text-sm
                     shadow-card hover:bg-primary-dark hover:shadow-card-hover
                     transition-all disabled:opacity-50 disabled:cursor-not-allowed
                     flex items-center justify-center gap-2"
            >
              <lucide-icon [img]="ic.Send" [size]="16" />
              {{ chargement() ? 'Envoi…' : 'Envoyer le message' }}
            </button>
          }
        </div>

        <!-- ---- Bandeau CTA ---- -->
        <div
          class="relative overflow-hidden bg-gradient-to-br from-primary to-primary-dark
                 rounded-2xl p-7 text-center text-white"
        >
          <div class="absolute -top-12 -right-12 w-40 h-40 bg-white/10 rounded-full blur-2xl"></div>
          <div class="absolute -bottom-12 -left-12 w-40 h-40 bg-white/10 rounded-full blur-2xl"></div>
          <div class="relative">
            <p class="font-bold text-lg mb-1">Vous cherchez plutôt un bien ?</p>
            <p class="text-blue-100 text-sm mb-6">
              Parcourez notre catalogue pendant que notre équipe vous répond.
            </p>
            <a
              routerLink="/biens"
              class="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-white text-primary
                     font-bold text-sm shadow-card-hover hover:-translate-y-0.5 transition-all"
            >
              Explorer nos biens <lucide-icon [img]="ic.ArrowRight" [size]="16" />
            </a>
          </div>
        </div>
      </div>
    </div>
  `,
  styles: [
    `
      .lbl {
        display: block;
        font-size: 11px;
        font-weight: 700;
        color: var(--color-muted);
        text-transform: uppercase;
        letter-spacing: 0.05em;
        margin-bottom: 6px;
      }
      .inp {
        width: 100%;
        box-sizing: border-box;
        padding: 12px 16px;
        border-radius: 12px;
        border: 1px solid #e2e8f0;
        background: var(--color-surface);
        font-size: 14px;
        color: var(--color-ink);
        outline: none;
        transition: all 0.15s;
      }
      .inp:focus {
        box-shadow: 0 0 0 2px var(--color-primary);
        background: #fff;
      }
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
export class ContactComponent implements OnInit, OnDestroy {
  private service = inject(PublicService);
  private toastr = inject(ToastrService);

  readonly ic = { MapPin, Phone, Mail, Clock, MessageCircle, ArrowRight, Send, CheckCircle2 };

  readonly chargement = signal(false);
  readonly envoye = signal(false);
  readonly erreur = signal<string | null>(null);

  f = { nom: '', email: '', sujet: '', message: '' };

  readonly images = [
    '/images/abby-rurenko-uOYak90r4L0-unsplash.jpg',
    '/images/frames-for-your-heart-2d4lAQAlbDA-unsplash.jpg',
    '/images/maison2.jpg',
    '/images/image8.jpg',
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

  valide(): boolean {
    return !!(this.f.nom.trim() && this.f.email.trim() && this.f.message.trim());
  }

  envoyer(): void {
    if (!this.valide() || this.chargement()) return;

    this.chargement.set(true);
    this.erreur.set(null);
    this.service
      .envoyerContact({
        nom: this.f.nom.trim(),
        email: this.f.email.trim(),
        sujet: this.f.sujet.trim() || undefined,
        message: this.f.message.trim(),
      })
      .subscribe({
        next: () => {
          this.chargement.set(false);
          this.envoye.set(true);
          this.f = { nom: '', email: '', sujet: '', message: '' };
          this.toastr.success('Message envoyé avec succès.');
        },
        error: (e) => {
          this.chargement.set(false);
          const erreurs = e?.error?.errors;
          this.erreur.set(
            erreurs ? Object.values(erreurs).flat().join(' ') : "Impossible d'envoyer le message.",
          );
        },
      });
  }
}
