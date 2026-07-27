import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { environment } from '../../../environments/environment';
import { PropertyCardData } from '../../shared/ui/property-card.component';
import { MapMarkerData } from '../../shared/ui/properties-map.component';

export interface DashboardData {
  kpis: {
    biens_publies: number;
    clients: number;
    agents: number;
    revenus_mois: number;
    visites_jour: number;
    vues_semaine: number;
  };
  revenus: { labels: string[]; locations: number[]; ventes: number[] };
  transactions: { locations: number[]; ventes: number[] };
  derniers_biens: PropertyCardData[];
  marqueurs: MapMarkerData[];
  paiements: {
    client: string;
    initiales: string;
    methode: string;
    ref: string;
    montant: number;
    statut: string;
  }[];
  activite_recente: { type: string; titre: string; detail: string; date: string }[];
}

@Injectable({ providedIn: 'root' })
export class DashboardService {
  private http = inject(HttpClient);

  charger() {
    return this.http.get<DashboardData>(`${environment.apiUrl}/admin/dashboard`);
  }
}
