import { Component, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { AuthService } from '../../core/services/auth.service';
import { LucideAngularModule, Eye, EyeOff, ArrowLeft } from 'lucide-angular';

/**
 * Cas d'utilisation « Se connecter » (UC1), avec l'extension
 * « Récupérer le mot de passe » et l'accès au cas « S'inscrire ».
 * Remplace : src/app/features/auth/login.component.ts
 */
@Component({
  selector: 'app-login',
  standalone: true,
  imports: [FormsModule, RouterLink, LucideAngularModule],
  template: `
    <div class="min-h-screen grid place-items-center bg-surface p-5">
      <div
        class="w-full max-w-md bg-white rounded-3xl shadow-card-hover p-9
                  animate-[monter_.4s_ease]"
      >
        <a
          routerLink="/accueil"
          class="inline-flex items-center gap-1.5 text-sm font-semibold text-muted
                  hover:text-primary transition-colors mb-5"
        >
          <lucide-icon [img]="ic.ArrowLeft" [size]="16" /> Retour à l'accueil
        </a>

        <div class="flex items-center gap-3 mb-7">
          <img src="/images/logo1.png" alt="ImmoPro" class="w-12 h-12 object-contain" />
          <span class="text-xl font-extrabold text-primary-dark">ImmoPro</span>
        </div>

        <h1 class="text-2xl font-extrabold text-ink">Bienvenue 👋</h1>
        <p class="text-sm text-muted mt-1 mb-6">Connectez-vous à votre espace</p>

        @if (erreur()) {
          <div class="bg-danger/10 text-danger text-sm font-semibold rounded-xl px-4 py-3 mb-4">
            {{ erreur() }}
          </div>
        }

        <label class="lbl">Adresse email</label>
        <input
          type="email"
          [(ngModel)]="email"
          placeholder="vous@exemple.com"
          (keyup.enter)="connecter()"
          class="inp mb-4"
        />

        <div class="flex items-center justify-between mb-1.5">
          <label class="lbl !mb-0">Mot de passe</label>
          <button
            (click)="motDePasseOublie()"
            type="button"
            class="text-xs font-semibold text-primary hover:underline"
          >
            Mot de passe oublié ?
          </button>
        </div>
        <div class="relative mb-6">
          <input
            [type]="voirMdp() ? 'text' : 'password'"
            [(ngModel)]="password"
            placeholder="••••••••"
            (keyup.enter)="connecter()"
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

        <button
          (click)="connecter()"
          [disabled]="chargement()"
          class="w-full py-3 rounded-xl bg-primary text-white font-bold text-sm
                       shadow-card hover:bg-primary-dark hover:shadow-card-hover
                       transition-all disabled:opacity-60 disabled:cursor-wait"
        >
          {{ chargement() ? 'Connexion…' : 'Se connecter' }}
        </button>

        <p class="text-center text-sm text-muted mt-6">
          Vous n'avez pas de compte ?
          <a routerLink="/register" class="font-bold text-primary hover:underline">
            Créer un compte
          </a>
        </p>
      </div>
    </div>

    <!-- Mot de passe oublié : information (extension du diagramme UC1) -->
    @if (modaleOubli()) {
      <div
        class="fixed inset-0 z-50 bg-primary-dark/40 backdrop-blur-sm
                  grid place-items-center p-4"
        (click)="modaleOubli.set(false)"
      >
        <div
          class="bg-white rounded-3xl shadow-card-hover p-7 max-w-sm w-full text-center"
          (click)="$event.stopPropagation()"
        >
          <h3 class="font-extrabold text-ink text-lg mb-2">Mot de passe oublié</h3>
          <p class="text-sm text-muted mb-6">
            Contactez l'administrateur de la plateforme à
            <span class="font-semibold text-ink">contact&#64;immopro.sn</span>
            pour réinitialiser votre mot de passe.
          </p>
          <button
            (click)="modaleOubli.set(false)"
            class="w-full py-2.5 rounded-xl bg-primary text-white text-sm font-bold
                         hover:bg-primary-dark transition-colors"
          >
            J'ai compris
          </button>
        </div>
      </div>
    }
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
export class LoginComponent {
  private auth = inject(AuthService);

  readonly ic = { Eye, EyeOff, ArrowLeft };
  email = '';
  password = '';
  readonly chargement = signal(false);
  readonly erreur = signal<string | null>(null);
  readonly voirMdp = signal(false);
  readonly modaleOubli = signal(false);

  motDePasseOublie(): void {
    this.modaleOubli.set(true);
  }

  async connecter(): Promise<void> {
    if (!this.email || !this.password) return;

    this.chargement.set(true);
    this.erreur.set(null);

    try {
      const user = await this.auth.login(this.email, this.password);
      this.auth.redirectByRole(user.role);
    } catch (e: any) {
      if (e.status === 401 || e.status === 422) {
        this.erreur.set('Email ou mot de passe incorrect.');
      } else {
        this.erreur.set('Impossible de contacter le serveur.');
      }
    } finally {
      this.chargement.set(false);
    }
  }
}
