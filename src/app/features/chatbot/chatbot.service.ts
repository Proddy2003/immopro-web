import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { environment } from '../../../environments/environment';

@Injectable({ providedIn: 'root' })
export class ChatbotService {
  private http = inject(HttpClient);

  /** Envoie un message à l'assistant ImmoPro et récupère sa réponse */
  envoyer(message: string) {
    return this.http.post<{ reponse: string }>(`${environment.apiUrl}/chatbot`, { message });
  }
}
