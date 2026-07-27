import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { environment } from '../../../environments/environment';
import { Pagine, Property, PropertyDetail } from '../properties/property.service';

export interface VisiteAgent {
  id: number;
  date_heure: string;
  statut: 'demandee' | 'confirmee' | 'effectuee' | 'annulee';
  commentaire: string | null;
  property: { id: number; titre: string; quartier: string; image: string } | null;
  client: { id: number; name: string; avatar: string | null } | null;
}

export interface AgentDashboard {
  kpis: {
    biens_geres: number;
    biens_disponibles: number;
    visites_jour: number;
    visites_avenir: number;
    visites_faites: number;
  };
  planning_jour: VisiteAgent[];
  prochaines: {
    id: number;
    date_heure: string;
    statut: string;
    property: { id: number; titre: string; quartier: string } | null;
    client: { id: number; name: string } | null;
  }[];
}

@Injectable({ providedIn: 'root' })
export class AgentService {
  private http = inject(HttpClient);

  dashboard() {
    return this.http.get<AgentDashboard>(`${environment.apiUrl}/agent/dashboard`);
  }

  biens(filtres: { search?: string; transaction?: string; page?: number }) {
    let params = new HttpParams();
    Object.entries(filtres).forEach(([k, v]) => {
      if (v) params = params.set(k, String(v));
    });
    return this.http.get<Pagine<Property>>(`${environment.apiUrl}/agent/properties`, { params });
  }

  bien(id: number) {
    return this.http.get<PropertyDetail>(`${environment.apiUrl}/agent/properties/${id}`);
  }

  visites(filtres: { statut?: string; date?: string; page?: number }) {
    let params = new HttpParams();
    Object.entries(filtres).forEach(([k, v]) => {
      if (v) params = params.set(k, String(v));
    });
    return this.http.get<Pagine<VisiteAgent>>(`${environment.apiUrl}/agent/visits`, { params });
  }

  changerStatut(id: number, statut: string, commentaire?: string) {
    return this.http.patch(`${environment.apiUrl}/agent/visits/${id}/statut`, {
      statut,
      commentaire,
    });
  }

  reprogrammer(id: number, date_heure: string) {
    return this.http.patch(`${environment.apiUrl}/agent/visits/${id}/reprogrammer`, { date_heure });
  }
}
