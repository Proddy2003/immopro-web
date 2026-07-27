import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { environment } from '../../../environments/environment';
import { Pagine } from '../properties/property.service';

export interface BienFavori {
  id: number;
  titre: string;
  quartier: string;
  prix: number;
  transaction: 'vente' | 'location';
  image: string;
  vues: number;
  favoris: number;
  statut?: string;
}

export interface VisiteClient {
  id: number;
  date_heure: string;
  statut: 'demandee' | 'confirmee' | 'effectuee' | 'annulee';
  property: { id: number; titre: string; quartier: string; image: string } | null;
}

export interface PaiementClient {
  id: number;
  montant: number;
  methode: 'wave' | 'orange_money' | 'carte';
  statut: 'reussi' | 'en_attente' | 'echoue';
  reference: string;
  paye_le: string;
  property: { id: number; titre: string; quartier: string } | null;
}

export interface ClientDashboard {
  kpis: { favoris: number; visites: number; visites_faites: number; paiements: number };
  visites_recentes: VisiteClient[];
  favoris_recents: BienFavori[];
}

export interface ContratClient {
  id: number;
  numero: string;
  type: 'bail' | 'vente';
  montant: number;
  date_debut: string;
  duree_mois: number | null;
  statut: 'actif' | 'resilie';
  property: { id: number; titre: string; quartier: string; image: string } | null;
}

@Injectable({ providedIn: 'root' })
export class ClientService {
  private http = inject(HttpClient);

  dashboard() {
    return this.http.get<ClientDashboard>(`${environment.apiUrl}/client/dashboard`);
  }

  favoris() {
    return this.http.get<BienFavori[]>(`${environment.apiUrl}/client/favorites`);
  }

  favorisIds() {
    return this.http.get<number[]>(`${environment.apiUrl}/client/favorites/ids`);
  }

  toggleFavori(propertyId: number) {
    return this.http.post<{ favori: boolean }>(
      `${environment.apiUrl}/client/favorites/${propertyId}`,
      {},
    );
  }

  visites(filtres: { statut?: string; page?: number }) {
    let params = new HttpParams();
    Object.entries(filtres).forEach(([k, v]) => {
      if (v) params = params.set(k, String(v));
    });
    return this.http.get<Pagine<VisiteClient>>(`${environment.apiUrl}/client/visits`, { params });
  }

  demanderVisite(donnees: { property_id: number; date_heure: string }) {
    return this.http.post(`${environment.apiUrl}/client/visits`, donnees);
  }

  paiements(page = 1) {
    return this.http.get<Pagine<PaiementClient>>(`${environment.apiUrl}/client/payments`, {
      params: { page },
    });
  }

  /** Initie un paiement électronique (Wave, Orange Money, carte) — statut « en_attente » */
  initierPaiement(donnees: {
    property_id: number;
    contract_id?: number;
    montant: number;
    methode: 'wave' | 'orange_money' | 'carte';
  }) {
    return this.http.post<PaiementClient>(`${environment.apiUrl}/client/payments/initier`, donnees);
  }

  /** Simule le retour de la passerelle de paiement une fois le paiement effectué */
  confirmerPaiement(id: number) {
    return this.http.patch<PaiementClient>(`${environment.apiUrl}/client/payments/${id}/confirmer`, {});
  }

  contrats(page = 1) {
    return this.http.get<Pagine<ContratClient>>(`${environment.apiUrl}/client/contracts`, {
      params: { page },
    });
  }

  telechargerContrat(id: number) {
    return this.http.get(`${environment.apiUrl}/client/contracts/${id}/telecharger`, {
      responseType: 'blob',
    });
  }
}
