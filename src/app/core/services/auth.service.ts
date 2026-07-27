import { HttpClient } from '@angular/common/http';
import { Injectable, computed, inject, signal } from '@angular/core';
import { Router } from '@angular/router';
import { firstValueFrom } from 'rxjs';
import { environment } from '../../../environments/environment';

export type Role = 'admin' | 'agent' | 'proprietaire' | 'client';

export interface Utilisateur {
  id: number;
  name: string;
  email: string;
  role: Role;
}

/** Données du formulaire d'inscription (cas d'utilisation « S'inscrire », UC1) */
export interface DonneesInscription {
  name: string;
  email: string;
  phone?: string;
  password: string;
  password_confirmation: string;
  role: 'client' | 'proprietaire';
}

@Injectable({ providedIn: 'root' })
export class AuthService {
  private http = inject(HttpClient);
  private router = inject(Router);

  readonly user = signal<Utilisateur | null>(this.restore());
  readonly isLoggedIn = computed(() => this.user() !== null);
  readonly role = computed(() => this.user()?.role ?? null);

  get token(): string | null {
    return localStorage.getItem('immopro_token');
  }

  async login(email: string, password: string): Promise<Utilisateur> {
    const res = await firstValueFrom(
      this.http.post<{ token: string; user: Utilisateur }>(`${environment.apiUrl}/login`, {
        email,
        password,
      }),
    );
    this.enregistrerSession(res.token, res.user);
    return res.user;
  }

  /** Inscription publique : crée le compte puis ouvre la session immédiatement. */
  async register(donnees: DonneesInscription): Promise<Utilisateur> {
    const res = await firstValueFrom(
      this.http.post<{ token: string; user: Utilisateur }>(
        `${environment.apiUrl}/register`,
        donnees,
      ),
    );
    this.enregistrerSession(res.token, res.user);
    return res.user;
  }

  async logout(): Promise<void> {
    try {
      await firstValueFrom(this.http.post(`${environment.apiUrl}/logout`, {}));
    } catch {
      /* token déjà expiré : on nettoie quand même */
    }
    localStorage.removeItem('immopro_token');
    localStorage.removeItem('immopro_user');
    this.user.set(null);
    this.router.navigate(['/login']);
  }

  redirectByRole(role: Role): void {
    const routes: Record<Role, string> = {
      admin: '/admin/dashboard',
      agent: '/agent/dashboard',
      proprietaire: '/proprietaire/dashboard',
      client: '/client/dashboard',
    };
    this.router.navigate([routes[role]]);
  }

  /** Persiste le jeton et l'utilisateur (factorisé entre login et register) */
  private enregistrerSession(token: string, user: Utilisateur): void {
    localStorage.setItem('immopro_token', token);
    localStorage.setItem('immopro_user', JSON.stringify(user));
    this.user.set(user);
  }

  private restore(): Utilisateur | null {
    try {
      const raw = localStorage.getItem('immopro_user');
      if (!raw || raw === 'undefined' || raw === 'null') return null;
      return JSON.parse(raw) as Utilisateur;
    } catch {
      localStorage.removeItem('immopro_user');
      localStorage.removeItem('immopro_token');
      return null;
    }
  }
}
