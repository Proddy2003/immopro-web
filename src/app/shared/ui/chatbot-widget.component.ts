import { AfterViewChecked, Component, ElementRef, ViewChild, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { LucideAngularModule, Bot, MessageCircle, Send, X } from 'lucide-angular';
import { ChatbotService } from '../../features/chatbot/chatbot.service';

interface MessageChat {
  auteur: 'utilisateur' | 'bot';
  texte: string;
}

/**
 * Assistant conversationnel flottant, disponible sur tout le site (visiteurs
 * et espaces connectés). Répond via l'API /api/chatbot (règles + données en direct).
 */
@Component({
  selector: 'ui-chatbot-widget',
  standalone: true,
  imports: [FormsModule, LucideAngularModule],
  template: `
    <div class="fixed bottom-5 right-5 z-50">
      @if (ouvert()) {
        <div
          class="w-[calc(100vw-2.5rem)] sm:w-96 h-[28rem] bg-white rounded-2xl shadow-card-hover
                 border border-slate-200 flex flex-col overflow-hidden mb-3"
          style="animation: apparaitre-chat .2s ease both"
        >
          <div class="flex items-center justify-between px-4 py-3 bg-primary text-white shrink-0">
            <div class="flex items-center gap-2">
              <lucide-icon [img]="ic.Bot" [size]="18" />
              <span class="font-bold text-sm">Assistant ImmoPro</span>
            </div>
            <button (click)="ouvert.set(false)" aria-label="Fermer l'assistant" class="hover:opacity-80">
              <lucide-icon [img]="ic.X" [size]="18" />
            </button>
          </div>

          <div #zoneMessages class="flex-1 overflow-y-auto px-3 py-3 space-y-2 bg-surface/40">
            @for (m of messages(); track $index) {
              <div class="flex" [class.justify-end]="m.auteur === 'utilisateur'">
                <div
                  class="max-w-[80%] rounded-2xl px-3 py-2 text-sm whitespace-pre-line"
                  [class]="
                    m.auteur === 'utilisateur'
                      ? 'bg-primary text-white rounded-br-sm'
                      : 'bg-white border border-slate-200 text-ink rounded-bl-sm'
                  "
                >
                  {{ m.texte }}
                </div>
              </div>
            }
            @if (chargement()) {
              <div class="flex justify-start">
                <div class="bg-white border border-slate-200 rounded-2xl rounded-bl-sm px-3 py-2 text-sm text-muted">
                  …
                </div>
              </div>
            }
          </div>

          <form (ngSubmit)="envoyer()" class="flex items-center gap-2 p-2 border-t border-surface shrink-0">
            <input
              [(ngModel)]="saisie"
              name="message"
              placeholder="Posez votre question…"
              autocomplete="off"
              class="flex-1 text-sm px-3 py-2 rounded-xl border border-slate-200 outline-none focus:border-primary"
            />
            <button
              type="submit"
              [disabled]="!saisie.trim() || chargement()"
              class="p-2 rounded-xl bg-primary text-white disabled:opacity-40 shrink-0"
              aria-label="Envoyer"
            >
              <lucide-icon [img]="ic.Send" [size]="16" />
            </button>
          </form>
        </div>
      }

      <button
        (click)="basculer()"
        class="w-14 h-14 rounded-full bg-primary text-white shadow-card-hover grid place-items-center
               hover:scale-105 transition-transform"
        [attr.aria-label]="ouvert() ? 'Fermer l\\'assistant' : 'Ouvrir l\\'assistant ImmoPro'"
      >
        <lucide-icon [img]="ouvert() ? ic.X : ic.MessageCircle" [size]="24" />
      </button>
    </div>
  `,
  styles: [
    `
      @keyframes apparaitre-chat {
        from {
          opacity: 0;
          transform: translateY(12px);
        }
        to {
          opacity: 1;
          transform: translateY(0);
        }
      }
    `,
  ],
})
export class ChatbotWidgetComponent implements AfterViewChecked {
  private service = inject(ChatbotService);
  @ViewChild('zoneMessages') private zoneMessages?: ElementRef<HTMLDivElement>;

  readonly ic = { Bot, MessageCircle, Send, X };
  readonly ouvert = signal(false);
  readonly chargement = signal(false);
  readonly messages = signal<MessageChat[]>([
    {
      auteur: 'bot',
      texte:
        "Bonjour 👋 Je suis l'assistant ImmoPro. Posez-moi une question sur nos biens, les visites, les contrats ou les paiements.",
    },
  ]);
  saisie = '';

  private doitDefiler = false;

  basculer(): void {
    this.ouvert.update((v) => !v);
  }

  envoyer(): void {
    const texte = this.saisie.trim();
    if (!texte) return;

    this.messages.update((liste) => [...liste, { auteur: 'utilisateur', texte }]);
    this.saisie = '';
    this.chargement.set(true);
    this.doitDefiler = true;

    this.service.envoyer(texte).subscribe({
      next: (res) => {
        this.messages.update((liste) => [...liste, { auteur: 'bot', texte: res.reponse }]);
        this.chargement.set(false);
        this.doitDefiler = true;
      },
      error: () => {
        this.messages.update((liste) => [
          ...liste,
          { auteur: 'bot', texte: 'Désolé, une erreur est survenue. Réessayez dans un instant.' },
        ]);
        this.chargement.set(false);
        this.doitDefiler = true;
      },
    });
  }

  ngAfterViewChecked(): void {
    if (this.doitDefiler && this.zoneMessages) {
      this.zoneMessages.nativeElement.scrollTop = this.zoneMessages.nativeElement.scrollHeight;
      this.doitDefiler = false;
    }
  }
}
