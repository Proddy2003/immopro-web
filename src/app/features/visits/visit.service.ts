import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { environment } from '../../../environments/environment';
import { Pagine } from '../properties/property.service';

export interface Visite {
  id: number;
  property_id: number;
  client_id: number;
  date_heure: string;
  statut: 'demandee' | 'confirmee' | 'effectuee' | 'annulee';
  property: { id: number; titre: string; quartier: string; image: string } | null;
  client: { id: number; name: string; avatar: string | null } | null;
}

@Injectable({ providedIn: 'root' })
export class VisitService {
  private http = inject(HttpClient);

  lister(filtres: { statut?: string; date?: string; page?: number }) {
    let params = new HttpParams();
    Object.entries(filtres).forEach(([k, v]) => {
      if (v) params = params.set(k, String(v));
    });
    return this.http.get<Pagine<Visite>>(`${environment.apiUrl}/admin/visits`, { params });
  }

  jour() {
    return this.http.get<Visite[]>(`${environment.apiUrl}/admin/visits/jour`);
  }

  planifier(donnees: { property_id: number; client_id: number; date_heure: string }) {
    return this.http.post(`${environment.apiUrl}/admin/visits`, donnees);
  }

  changerStatut(id: number, statut: string) {
    return this.http.patch(`${environment.apiUrl}/admin/visits/${id}/statut`, { statut });
  }

  supprimer(id: number) {
    return this.http.delete(`${environment.apiUrl}/admin/visits/${id}`);
  }
}
