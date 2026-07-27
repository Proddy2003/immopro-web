import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { environment } from '../../../environments/environment';

export interface Property {
  id: number;
  titre: string;
  quartier: string;
  type: string;
  transaction: 'vente' | 'location';
  prix: number;
  image: string;
  statut: string;
  vues: number;
  favoris: number;
  pieces: number;
  surface: number;
}

export interface PropertyDetail extends Property {
  description: string | null;
  chambres: number | null;
  salles_bain: number | null;
  etages: number | null;
  parkings: number | null;
  annee: number | null;
  etat: string | null;
  meuble: boolean;
  negociable: boolean;
  equipements: string[] | null;
  latitude: number | null;
  longitude: number | null;
  images: { id: number; chemin: string }[];
}

export interface Pagine<T> {
  data: T[];
  current_page: number;
  last_page: number;
  total: number;
}

@Injectable({ providedIn: 'root' })
export class PropertyService {
  private http = inject(HttpClient);

  lister(filtres: { search?: string; type?: string; transaction?: string; page?: number }) {
    let params = new HttpParams();
    Object.entries(filtres).forEach(([k, v]) => {
      if (v) params = params.set(k, String(v));
    });
    return this.http.get<Pagine<Property>>(`${environment.apiUrl}/admin/properties`, { params });
  }

  obtenir(id: number) {
    return this.http.get<PropertyDetail>(`${environment.apiUrl}/admin/properties/${id}`);
  }

  creer(donnees: FormData) {
    return this.http.post<Property>(`${environment.apiUrl}/admin/properties`, donnees);
  }

  modifier(id: number, donnees: FormData) {
    donnees.append('_method', 'PUT'); // Laravel lit PUT via POST pour les FormData
    return this.http.post<Property>(`${environment.apiUrl}/admin/properties/${id}`, donnees);
  }

  basculerStatut(id: number) {
    return this.http.patch<Property>(`${environment.apiUrl}/admin/properties/${id}/statut`, {});
  }

  supprimer(id: number) {
    return this.http.delete(`${environment.apiUrl}/admin/properties/${id}`);
  }
}
