import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { environment } from '../../../environments/environment';
import { Pagine } from '../properties/property.service';

export interface Utilisateur {
  id: number;
  name: string;
  email: string;
  phone: string | null;
  avatar: string | null;
  is_active: boolean;
  role: string | null;
  created_at: string;
}

export interface UtilisateurDetail extends Utilisateur {
  date_naissance: string | null;
  genre: string | null;
  adresse: string | null;
  ville: string | null;
  pays: string | null;
  code_postal: string | null;
}

export interface UserStats {
  total: number;
  admins: number;
  agents: number;
  proprietaires: number;
  clients: number;
}

@Injectable({ providedIn: 'root' })
export class UserService {
  private http = inject(HttpClient);

  lister(filtres: { search?: string; role?: string; page?: number }) {
    let params = new HttpParams();
    Object.entries(filtres).forEach(([k, v]) => {
      if (v) params = params.set(k, String(v));
    });
    return this.http.get<Pagine<Utilisateur>>(`${environment.apiUrl}/admin/users`, { params });
  }

  stats() {
    return this.http.get<UserStats>(`${environment.apiUrl}/admin/users/stats`);
  }

  obtenir(id: number) {
    return this.http.get<UtilisateurDetail>(`${environment.apiUrl}/admin/users/${id}`);
  }

  creer(donnees: FormData) {
    return this.http.post(`${environment.apiUrl}/admin/users`, donnees);
  }

  modifier(id: number, donnees: FormData) {
    return this.http.post(`${environment.apiUrl}/admin/users/${id}`, donnees);
  }

  basculerActif(id: number) {
    return this.http.patch<{ is_active: boolean }>(
      `${environment.apiUrl}/admin/users/${id}/actif`,
      {},
    );
  }

  supprimer(id: number) {
    return this.http.delete(`${environment.apiUrl}/admin/users/${id}`);
  }
}
