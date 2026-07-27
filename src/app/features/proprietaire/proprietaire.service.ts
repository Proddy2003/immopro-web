import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { environment } from '../../../environments/environment';
import { Pagine, Property, PropertyDetail } from '../properties/property.service';

export interface VisiteProprio {
  id: number;
  date_heure: string;
  statut: 'demandee' | 'confirmee' | 'effectuee' | 'annulee';
  property: { id: number; titre: string; quartier: string; image: string } | null;
  client: { id: number; name: string; avatar: string | null } | null;
}

export interface PaiementProprio {
  id: number;
  montant: number;
  methode: 'wave' | 'orange_money' | 'carte';
  statut: 'reussi' | 'en_attente' | 'echoue';
  reference: string;
  paye_le: string;
  property: { id: number; titre: string; quartier: string } | null;
  client: { id: number; name: string; avatar: string | null } | null;
}

export interface StatsProprio {
  total_encaisse: number;
  ce_mois: number;
  reussies: number;
  en_attente: number;
  par_methode: { methode: string; total: number }[];
}

export interface ContratProprio {
  id: number;
  numero: string;
  type: 'bail' | 'vente';
  montant: number;
  date_debut: string;
  duree_mois: number | null;
  statut: 'actif' | 'resilie';
  property: { id: number; titre: string; quartier: string; image: string } | null;
  client: { id: number; name: string; avatar: string | null } | null;
}

export interface NouveauContratProprio {
  property_id: number;
  client_id: number;
  visit_id?: number | null;
  type: 'bail' | 'vente';
  montant: number;
  date_debut: string;
  duree_mois?: number | null;
}

export interface ProprioDashboard {
  kpis: {
    total_biens: number;
    biens_publies: number;
    biens_loues: number;
    visites_attente: number;
    revenus_mois: number;
    revenus_total: number;
  };
  revenus: { labels: string[]; locations: number[]; ventes: number[] };
  derniers_biens: {
    id: number;
    titre: string;
    quartier: string;
    prix: number;
    transaction: string;
    image: string;
    vues: number;
    favoris: number;
    statut: string;
  }[];
  visites_recentes: {
    id: number;
    date_heure: string;
    statut: string;
    property: { id: number; titre: string } | null;
    client: { id: number; name: string; avatar: string | null } | null;
  }[];
}

@Injectable({ providedIn: 'root' })
export class ProprietaireService {
  private http = inject(HttpClient);

  dashboard() {
    return this.http.get<ProprioDashboard>(`${environment.apiUrl}/proprietaire/dashboard`);
  }

  lister(filtres: { search?: string; type?: string; transaction?: string; page?: number }) {
    let params = new HttpParams();
    Object.entries(filtres).forEach(([k, v]) => {
      if (v) params = params.set(k, String(v));
    });
    return this.http.get<Pagine<Property>>(`${environment.apiUrl}/proprietaire/properties`, {
      params,
    });
  }

  obtenir(id: number) {
    return this.http.get<PropertyDetail>(`${environment.apiUrl}/proprietaire/properties/${id}`);
  }

  creer(donnees: FormData) {
    return this.http.post(`${environment.apiUrl}/proprietaire/properties`, donnees);
  }

  modifier(id: number, donnees: FormData) {
    return this.http.post(`${environment.apiUrl}/proprietaire/properties/${id}`, donnees);
  }

  supprimer(id: number) {
    return this.http.delete(`${environment.apiUrl}/proprietaire/properties/${id}`);
  }

  /* ---- Visites ---- */
  visites(filtres: { statut?: string; page?: number }) {
    let params = new HttpParams();
    Object.entries(filtres).forEach(([k, v]) => {
      if (v) params = params.set(k, String(v));
    });
    return this.http.get<Pagine<VisiteProprio>>(`${environment.apiUrl}/proprietaire/visits`, {
      params,
    });
  }

  changerStatutVisite(id: number, statut: string) {
    return this.http.patch(`${environment.apiUrl}/proprietaire/visits/${id}/statut`, { statut });
  }

  reprogrammerVisite(id: number, date_heure: string) {
    return this.http.patch(`${environment.apiUrl}/proprietaire/visits/${id}/reprogrammer`, {
      date_heure,
    });
  }

  /* ---- Paiements ---- */
  paiements(filtres: { statut?: string; methode?: string; page?: number }) {
    let params = new HttpParams();
    Object.entries(filtres).forEach(([k, v]) => {
      if (v) params = params.set(k, String(v));
    });
    return this.http.get<Pagine<PaiementProprio>>(`${environment.apiUrl}/proprietaire/payments`, {
      params,
    });
  }

  statsPaiements() {
    return this.http.get<StatsProprio>(`${environment.apiUrl}/proprietaire/payments/stats`);
  }

  /* ---- Contrats ---- */
  contrats(filtres: { statut?: string; page?: number }) {
    let params = new HttpParams();
    Object.entries(filtres).forEach(([k, v]) => {
      if (v) params = params.set(k, String(v));
    });
    return this.http.get<Pagine<ContratProprio>>(`${environment.apiUrl}/proprietaire/contracts`, {
      params,
    });
  }

  genererContrat(donnees: NouveauContratProprio) {
    return this.http.post<ContratProprio>(`${environment.apiUrl}/proprietaire/contracts`, donnees);
  }

  telechargerContrat(id: number) {
    return this.http.get(`${environment.apiUrl}/proprietaire/contracts/${id}/telecharger`, {
      responseType: 'blob',
    });
  }
}
