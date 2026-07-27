import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { environment } from '../../../environments/environment';
import { Pagine, PropertyDetail } from '../properties/property.service';
import { MapMarkerData } from '../../shared/ui/properties-map.component';

export interface BienPublic {
  id: number;
  titre: string;
  quartier: string;
  type: string;
  transaction: 'vente' | 'location';
  prix: number;
  image: string;
  vues: number;
  favoris: number;
}

export interface HomeData {
  vedettes: BienPublic[];
  marqueurs: MapMarkerData[];
  stats: { biens: number; quartiers: number; ventes: number; locations: number };
  quartiers: string[];
}

@Injectable({ providedIn: 'root' })
export class PublicService {
  private http = inject(HttpClient);

  home() {
    return this.http.get<HomeData>(`${environment.apiUrl}/public/home`);
  }

  properties(filtres: {
    search?: string;
    type?: string;
    transaction?: string;
    quartier?: string;
    prixMin?: number;
    prixMax?: number;
    tri?: string;
    page?: number;
  }) {
    let params = new HttpParams();
    if (filtres.search) params = params.set('search', filtres.search);
    if (filtres.type) params = params.set('type', filtres.type);
    if (filtres.transaction) params = params.set('transaction', filtres.transaction);
    if (filtres.quartier) params = params.set('quartier', filtres.quartier);
    if (filtres.prixMin) params = params.set('prix_min', String(filtres.prixMin));
    if (filtres.prixMax) params = params.set('prix_max', String(filtres.prixMax));
    if (filtres.tri) params = params.set('tri', filtres.tri);
    if (filtres.page) params = params.set('page', String(filtres.page));
    return this.http.get<Pagine<BienPublic>>(`${environment.apiUrl}/public/properties`, { params });
  }

  property(id: number) {
    return this.http.get<PropertyDetail>(`${environment.apiUrl}/public/properties/${id}`);
  }

  envoyerContact(donnees: { nom: string; email: string; sujet?: string; message: string }) {
    return this.http.post<{ message: string }>(`${environment.apiUrl}/contact`, donnees);
  }
}
