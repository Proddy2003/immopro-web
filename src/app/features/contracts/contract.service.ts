import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { environment } from '../../../environments/environment';
import { Pagine } from '../properties/property.service';

export interface Contrat {
  id: number;
  numero: string;
  type: 'bail' | 'vente';
  montant: number;
  date_debut: string;
  duree_mois: number | null;
  statut: 'actif' | 'resilie';
  created_at: string;
  property: { id: number; titre: string; quartier: string; image: string } | null;
  client: { id: number; name: string; avatar: string | null } | null;
}

export interface NouveauContrat {
  property_id: number;
  client_id: number;
  visit_id?: number | null;
  type: 'bail' | 'vente';
  montant: number;
  date_debut: string;
  duree_mois?: number | null;
}

@Injectable({ providedIn: 'root' })
export class ContractService {
  private http = inject(HttpClient);

  lister(filtres: { search?: string; statut?: string; type?: string; page?: number }) {
    let params = new HttpParams();
    Object.entries(filtres).forEach(([k, v]) => {
      if (v) params = params.set(k, String(v));
    });
    return this.http.get<Pagine<Contrat>>(`${environment.apiUrl}/admin/contracts`, { params });
  }

  generer(donnees: NouveauContrat) {
    return this.http.post<Contrat>(`${environment.apiUrl}/admin/contracts`, donnees);
  }

  telecharger(id: number) {
    return this.http.get(`${environment.apiUrl}/admin/contracts/${id}/telecharger`, {
      responseType: 'blob',
    });
  }

  resilier(id: number) {
    return this.http.patch<Contrat>(`${environment.apiUrl}/admin/contracts/${id}/resilier`, {});
  }
}

// Déclenche le téléchargement d'un blob PDF côté navigateur
export function telechargerBlob(blob: Blob, nomFichier: string): void {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = nomFichier;
  a.click();
  URL.revokeObjectURL(url);
}
