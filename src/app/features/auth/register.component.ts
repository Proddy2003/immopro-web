import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { AuthService } from '../../core/services/auth.service';
import { LucideAngularModule, Eye, EyeOff, Check, User, Home, ArrowLeft } from 'lucide-angular';

/**
 * Cas d'utilisation « S'inscrire » (UC1) — acteur Visiteur.
 * Le visiteur crée un compte Client ou Propriétaire, puis est connecté automatiquement.
 * À placer dans : src/app/features/auth/register.component.ts
 */
@Component({
  selector: 'app-register',
  standalone: true,
  imports: [FormsModule, RouterLink, LucideAngularModule],
  template: `
    <div class="min-h-screen grid place-items-center bg-surface p-5">
      <div
        class="w-full max-w-lg bg-white rounded-3xl shadow-card-hover p-9
                  animate-[monter_.4s_ease]"
      >
        <a
          routerLink="/accueil"
          class="inline-flex items-center gap-1.5 text-sm font-semibold text-muted
                  hover:text-primary transition-colors mb-5"
        >
          <lucide-icon [img]="ic.ArrowLeft" [size]="16" /> Retour à l'accueil
        </a>

        <div class="flex items-center gap-3 mb-6">
          <img src="/images/logo1.png" alt="ImmoPro" class="w-12 h-12 object-contain" />
          <span class="text-xl font-extrabold text-primary-dark">ImmoPro</span>
        </div>

        <h1 class="text-2xl font-extrabold text-ink">Créer un compte</h1>
        <p class="text-sm text-muted mt-1 mb-6">
          Rejoignez ImmoPro pour suivre vos biens, vos visites et vos paiements
        </p>

        @if (erreur()) {
          <div class="bg-danger/10 text-danger text-sm font-semibold rounded-xl px-4 py-3 mb-5">
            {{ erreur() }}
          </div>
        }

        <!-- ===== Type de compte ===== -->
        <label class="lbl">Je suis…</label>
        <div class="grid grid-cols-2 gap-3 mb-5">
          <button
            (click)="f.role = 'client'"
            class="flex items-center gap-3 p-4 rounded-2xl border-2 transition-all text-left"
            [class]="
              f.role === 'client'
                ? 'border-primary bg-primary-soft'
                : 'border-slate-200 hover:border-primary/40'
            "
          >
            <span
              class="w-10 h-10 rounded-xl grid place-items-center shrink-0"
              [class]="f.role === 'client' ? 'bg-primary text-white' : 'bg-surface text-muted'"
            >
              <lucide-icon [img]="ic.User" [size]="18" />
            </span>
            <div>
              <p class="text-sm font-bold text-ink">Client</p>
              <p class="text-xs text-muted">Je cherche un bien</p>
            </div>
          </button>

          <button
            (click)="f.role = 'proprietaire'"
            class="flex items-center gap-3 p-4 rounded-2xl border-2 transition-all text-left"
            [class]="
              f.role === 'proprietaire'
                ? 'border-primary bg-primary-soft'
                : 'border-slate-200 hover:border-primary/40'
            "
          >
            <span
              class="w-10 h-10 rounded-xl grid place-items-center shrink-0"
              [class]="
                f.role === 'proprietaire' ? 'bg-primary text-white' : 'bg-surface text-muted'
              "
            >
              <lucide-icon [img]="ic.Home" [size]="18" />
            </span>
            <div>
              <p class="text-sm font-bold text-ink">Propriétaire</p>
              <p class="text-xs text-muted">Je confie un bien</p>
            </div>
          </button>
        </div>

        <!-- ===== Identité ===== -->
        <label class="lbl">Nom complet *</label>
        <input [(ngModel)]="f.name" placeholder="Ex : Awa Diop" class="inp mb-4" />

        <div class="grid sm:grid-cols-2 gap-4 mb-4">
          <div>
            <label class="lbl">Adresse email *</label>
            <input type="email" [(ngModel)]="f.email" placeholder="vous@exemple.com" class="inp" />
          </div>
          <div>
            <label class="lbl">Téléphone</label>
            <input [(ngModel)]="f.phone" placeholder="+221 77 000 00 00" class="inp" />
          </div>
        </div>

        <!-- ===== Mot de passe ===== -->
        <label class="lbl">Mot de passe *</label>
        <div class="relative mb-4">
          <input
            [type]="voirMdp() ? 'text' : 'password'"
            [(ngModel)]="f.password"
            placeholder="6 caractères minimum"
            class="inp pr-11"
          />
          <button
            (click)="voirMdp.set(!voirMdp())"
            type="button"
            class="absolute right-3 top-1/2 -translate-y-1/2 text-muted
                         hover:text-ink transition-colors"
          >
            <lucide-icon [img]="voirMdp() ? ic.EyeOff : ic.Eye" [size]="17" />
          </button>
        </div>

        <label class="lbl">Confirmer le mot de passe *</label>
        <input
          [type]="voirMdp() ? 'text' : 'password'"
          [(ngModel)]="f.password_confirmation"
          (keyup.enter)="sInscrire()"
          placeholder="Retapez le mot de passe"
          class="inp"
        />

        @if (f.password_confirmation && f.password !== f.password_confirmation) {
          <p class="text-xs text-danger font-semibold mt-2">
            Les mots de passe ne correspondent pas.
          </p>
        }

        <button
          (click)="sInscrire()"
          [disabled]="chargement() || !valide()"
          class="w-full mt-6 py-3 rounded-xl bg-primary text-white font-bold text-sm
                       shadow-card hover:bg-primary-dark hover:shadow-card-hover
                       transition-all disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {{ chargement() ? 'Création du compte…' : 'Créer mon compte' }}
        </button>

        <p class="text-center text-sm text-muted mt-5">
          Vous avez déjà un compte ?
          <a routerLink="/login" class="font-bold text-primary hover:underline"> Se connecter </a>
        </p>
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
      @keyframes monter {
        from {
          opacity: 0;
          transform: translateY(14px);
        }
        to {
          opacity: 1;
          transform: translateY(0);
        }
      }
    `,
  ],
})
export class RegisterComponent implements OnInit {
  private auth = inject(AuthService);
  private router = inject(Router);
  private route = inject(ActivatedRoute);

  readonly ic = { Eye, EyeOff, Check, User, Home, ArrowLeft };
  readonly chargement = signal(false);
  readonly erreur = signal<string | null>(null);
  readonly voirMdp = signal(false);

  f = {
    name: '',
    email: '',
    phone: '',
    password: '',
    password_confirmation: '',
    role: 'client' as 'client' | 'proprietaire',
  };

  ngOnInit(): void {
    if (this.route.snapshot.queryParamMap.get('role') === 'proprietaire') {
      this.f.role = 'proprietaire';
    }
  }

  valide(): boolean {
    return !!(
      this.f.name.trim() &&
      this.f.email.trim() &&
      this.f.password.length >= 6 &&
      this.f.password === this.f.password_confirmation
    );
  }

  async sInscrire(): Promise<void> {
    if (!this.valide() || this.chargement()) return;

    this.chargement.set(true);
    this.erreur.set(null);

    try {
      const user = await this.auth.register({
        name: this.f.name.trim(),
        email: this.f.email.trim(),
        phone: this.f.phone.trim() || undefined,
        password: this.f.password,
        password_confirmation: this.f.password_confirmation,
        role: this.f.role,
      });
      this.auth.redirectByRole(user.role);
    } catch (e: any) {
      const erreurs = e?.error?.errors;
      if (erreurs) {
        this.erreur.set(Object.values(erreurs).flat().join(' '));
      } else if (e?.status === 422) {
        this.erreur.set('Cette adresse email est déjà utilisée.');
      } else {
        this.erreur.set('Impossible de créer le compte. Réessayez.');
      }
    } finally {
      this.chargement.set(false);
    }
  }
}
