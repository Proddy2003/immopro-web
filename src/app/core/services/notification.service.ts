import { HttpClient } from '@angular/common/http';
import { Injectable, inject, signal } from '@angular/core';
import { environment } from '../../../environments/environment';
import { Pagine } from '../../features/properties/property.service';

export interface NotificationItem {
  id: number;
  type: string;
  titre: string;
  message: string;
  lien: string | null;
  lu_le: string | null;
  created_at: string;
}

@Injectable({ providedIn: 'root' })
export class NotificationService {
  private http = inject(HttpClient);

  readonly nonLues = signal(0);

  liste() {
    return this.http.get<Pagine<NotificationItem>>(`${environment.apiUrl}/notifications`);
  }

  rafraichirCompteur(): void {
    this.http.get<{ total: number }>(`${environment.apiUrl}/notifications/non-lues`).subscribe({
      next: (r) => this.nonLues.set(r.total),
      error: () => {},
    });
  }

  marquerLue(id: number) {
    return this.http.patch(`${environment.apiUrl}/notifications/${id}/lue`, {});
  }

  toutMarquerLu() {
    return this.http.patch(`${environment.apiUrl}/notifications/tout-lire`, {});
  }
}
