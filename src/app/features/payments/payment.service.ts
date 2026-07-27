import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { environment } from '../../../environments/environment';
import { Pagine } from '../properties/property.service';

export interface Paiement {
  id: number;
  montant: number;
  methode: 'wave' | 'orange_money' | 'carte';
  statut: 'reussi' | 'en_attente' | 'echoue';
  reference: string;
  paye_le: string;
  property: { id: number; titre: string; quartier: string } | null;
  client: { id: number; name: string; avatar: string | null } | null;
}

export interface LigneExport {
  reference: string;
  client: string | null;
  bien: string | null;
  montant: number;
  methode: string;
  statut: string;
  date: string;
}

export interface PaymentStats {
  total: number;
  total_encaisse: number;
  reussies: number;
  en_attente: number;
  ce_mois: number;
  evolution: { labels: string[]; valeurs: number[] };
  par_methode: { methode: string; total: number }[];
  recentes: { methode: string; montant: number; client: string; paye_le: string }[];
}

@Injectable({ providedIn: 'root' })
export class PaymentService {
  private http = inject(HttpClient);

  lister(filtres: { statut?: string; methode?: string; search?: string; page?: number }) {
    let params = new HttpParams();
    Object.entries(filtres).forEach(([k, v]) => {
      if (v) params = params.set(k, String(v));
    });
    return this.http.get<Pagine<Paiement>>(`${environment.apiUrl}/admin/payments`, { params });
  }

  stats() {
    return this.http.get<PaymentStats>(`${environment.apiUrl}/admin/payments/stats`);
  }

  exporter() {
    return this.http.get<LigneExport[]>(`${environment.apiUrl}/admin/payments/export`);
  }
}
