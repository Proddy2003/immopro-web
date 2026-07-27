import { Component, OnInit, inject, signal } from '@angular/core';
import { DecimalPipe } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute } from '@angular/router';
import { ToastrService } from 'ngx-toastr';
import { ContractService, Contrat, telechargerBlob } from './contract.service';
import { PropertyService, Property, Pagine } from '../properties/property.service';
import { UserService, Utilisateur } from '../users/user.service';
import {
  LucideAngularModule, Plus, Search, ChevronLeft, ChevronRight,
  FileText, Download, Ban, X,
} from 'lucide-angular';

const STATUTS: Record<string, { label: string; classe: string }> = {
  actif:   { label: 'Actif',   classe: 'bg-success/10 text-success' },
  resilie: { label: 'Résilié', classe: 'bg-danger/10 text-danger' },
};

@Component({
  selector: 'app-contracts-page',
  standalone: true,
  imports: [DecimalPipe, FormsModule, LucideAngularModule],
  template: `
    <header class="mb-6 flex items-end justify-between flex-wrap gap-3">
      <div>
        <h1 class="text-2xl font-extrabold text-ink">Contrats</h1>
        <p class="text-sm text-muted mt-0.5">Génération et suivi des contrats de bail et de vente</p>
      </div>
      <button (click)="ouvrirModale()"
              class="flex items-center gap-2 px-4 py-2 rounded-full bg-primary text-white
                     text-sm font-semibold shadow-card hover:bg-primary-dark transition-colors">
        <lucide-icon [img]="ic.Plus" [size]="16" /> Générer un contrat
      </button>
    </header>

    <div class="flex flex-wrap items-center gap-2 mb-4">
      <div class="flex items-center gap-2 bg-white border border-slate-200 rounded-full px-3 py-1.5">
        <lucide-icon [img]="ic.Search" [size]="14" class="text-muted" />
        <input type="text" [(ngModel)]="recherche" (ngModelChange)="chercher()"
               placeholder="N° contrat ou client…"
               class="bg-transparent outline-none text-sm w-40 placeholder:text-muted text-ink" />
      </div>
      <select [(ngModel)]="statutFiltre" (ngModelChange)="filtrer()"
              class="px-3 py-1.5 rounded-full border border-slate-200 bg-white text-xs font-semibold text-ink outline-none">
        <option value="">Tous les statuts</option>
        <option value="actif">Actif</option>
        <option value="resilie">Résilié</option>
      </select>
      <select [(ngModel)]="typeFiltre" (ngModelChange)="filtrer()"
              class="px-3 py-1.5 rounded-full border border-slate-200 bg-white text-xs font-semibold text-ink outline-none">
        <option value="">Tous les types</option>
        <option value="bail">Bail</option>
        <option value="vente">Vente</option>
      </select>
    </div>

    @if (chargement()) {
      <p class="text-muted">Chargement…</p>
    } @else if (page(); as p) {
      <div class="bg-white rounded-2xl shadow-card overflow-hidden" style="animation: apparaitre .3s ease both">
        <table class="w-full text-sm">
          <thead>
            <tr class="border-b border-surface">
              <th class="th">N° contrat</th>
              <th class="th hidden md:table-cell">Bien</th>
              <th class="th hidden sm:table-cell">Client</th>
              <th class="th">Type</th>
              <th class="th">Montant</th>
              <th class="th">Statut</th>
              <th class="th text-right">Actions</th>
            </tr>
          </thead>
          <tbody>
            @for (c of p.data; track c.id) {
              <tr class="border-b border-surface last:border-0 hover:bg-surface/60 transition-colors">
                <td class="td font-bold text-primary">{{ c.numero }}</td>
                <td class="td hidden md:table-cell text-muted truncate max-w-36">{{ c.property?.titre ?? '—' }}</td>
                <td class="td hidden sm:table-cell text-muted">{{ c.client?.name ?? '—' }}</td>
                <td class="td capitalize">{{ c.type }}</td>
                <td class="td font-extrabold text-ink tabular-nums">{{ c.montant | number:'1.0-0' }}</td>
                <td class="td">
                  <span class="text-xs font-bold px-2.5 py-1 rounded-full" [class]="statutInfo(c.statut).classe">
                    {{ statutInfo(c.statut).label }}
                  </span>
                </td>
                <td class="td text-right whitespace-nowrap">
                  <button (click)="telecharger(c)" title="Télécharger le PDF"
                          class="p-2 rounded-lg text-muted hover:bg-primary-soft hover:text-primary transition-colors">
                    <lucide-icon [img]="ic.Download" [size]="16" />
                  </button>
                  @if (c.statut === 'actif') {
                    <button (click)="resilier(c)" title="Résilier"
                            class="p-2 rounded-lg text-muted hover:bg-danger/10 hover:text-danger transition-colors">
                      <lucide-icon [img]="ic.Ban" [size]="16" />
                    </button>
                  }
                </td>
              </tr>
            } @empty {
              <tr><td colspan="7" class="td text-center text-muted py-8">Aucun contrat.</td></tr>
            }
          </tbody>
        </table>
      </div>

      @if (p.last_page > 1) {
        <div class="flex items-center justify-center gap-3 mt-5 mb-8">
          <button (click)="allerPage(p.current_page - 1)" [disabled]="p.current_page <= 1"
                  class="p-2 rounded-full bg-white shadow-card text-ink disabled:opacity-40 hover:bg-primary-soft transition-colors">
            <lucide-icon [img]="ic.ChevronLeft" [size]="18" />
          </button>
          <span class="text-sm font-semibold text-muted">Page {{ p.current_page }} / {{ p.last_page }}</span>
          <button (click)="allerPage(p.current_page + 1)" [disabled]="p.current_page >= p.last_page"
                  class="p-2 rounded-full bg-white shadow-card text-ink disabled:opacity-40 hover:bg-primary-soft transition-colors">
            <lucide-icon [img]="ic.ChevronRight" [size]="18" />
          </button>
        </div>
      }
    }

    <!-- ---- Modale de génération ---- -->
    @if (modaleOuverte()) {
      <div class="fixed inset-0 z-50 bg-primary-dark/40 backdrop-blur-sm grid place-items-center p-4"
           (click)="modaleOuverte.set(false)">
        <div class="bg-white rounded-3xl shadow-card-hover p-7 max-w-md w-full" (click)="$event.stopPropagation()">
          <div class="flex items-center justify-between mb-5">
            <h3 class="font-extrabold text-ink text-lg flex items-center gap-2">
              <lucide-icon [img]="ic.FileText" [size]="18" class="text-primary" /> Générer un contrat
            </h3>
            <button (click)="modaleOuverte.set(false)" class="p-2 rounded-lg hover:bg-primary-soft transition-colors">
              <lucide-icon [img]="ic.X" [size]="18" />
            </button>
          </div>

          <label class="lbl">Bien *</label>
          <select [(ngModel)]="nf.property_id" (ngModelChange)="onProprieteChangee()" class="inp mb-4">
            <option [ngValue]="null">Sélectionnez un bien</option>
            @for (b of biens(); track b.id) {
              <option [ngValue]="b.id">{{ b.titre }} — {{ b.quartier }}</option>
            }
          </select>

          <label class="lbl">Client *</label>
          <select [(ngModel)]="nf.client_id" class="inp mb-4">
            <option [ngValue]="null">Sélectionnez un client</option>
            @for (c of clients(); track c.id) {
              <option [ngValue]="c.id">{{ c.name }}</option>
            }
          </select>

          <label class="lbl">Type de contrat *</label>
          <select [(ngModel)]="nf.type" class="inp mb-4">
            <option value="bail">Bail (location)</option>
            <option value="vente">Vente</option>
          </select>

          <label class="lbl">{{ nf.type === 'bail' ? 'Loyer mensuel (FCFA) *' : 'Prix de vente (FCFA) *' }}</label>
          <input type="number" [(ngModel)]="nf.montant" min="1" class="inp mb-4" />

          <label class="lbl">Date de prise d'effet *</label>
          <input type="date" [(ngModel)]="nf.date_debut" class="inp mb-4" />

          @if (nf.type === 'bail') {
            <label class="lbl">Durée (mois) *</label>
            <input type="number" [(ngModel)]="nf.duree_mois" min="1" class="inp mb-6" />
          }

          <button (click)="generer()" [disabled]="envoi() || !valide()"
                  class="w-full py-3 rounded-xl bg-primary text-white font-bold text-sm shadow-card
                         hover:bg-primary-dark transition-all disabled:opacity-50 disabled:cursor-not-allowed">
            {{ envoi() ? 'Génération…' : 'Générer le contrat (PDF)' }}
          </button>
        </div>
      </div>
    }
  `,
  styles: [`
    .th { text-align: left; padding: 12px 16px; font-size: 11px; font-weight: 700;
      text-transform: uppercase; letter-spacing: .05em; color: var(--color-muted); }
    .th.text-right { text-align: right; }
    .td { padding: 12px 16px; }
    .lbl { display: block; font-size: 11px; font-weight: 700; color: var(--color-muted);
      text-transform: uppercase; letter-spacing: .05em; margin-bottom: 6px; }
    .inp { width: 100%; box-sizing: border-box; padding: 10px 14px; border-radius: 12px;
      border: 1px solid #e2e8f0; background: var(--color-surface); font-size: 14px; color: var(--color-ink); outline: none; }
    .inp:focus { box-shadow: 0 0 0 2px var(--color-primary); }
    @keyframes apparaitre { from { opacity: 0; transform: translateY(10px); } to { opacity: 1; transform: translateY(0); } }
  `],
})
export class ContractsPageComponent implements OnInit {
  private service = inject(ContractService);
  private propertyService = inject(PropertyService);
  private userService = inject(UserService);
  private toastr = inject(ToastrService);
  private route = inject(ActivatedRoute);

  readonly ic = { Plus, Search, ChevronLeft, ChevronRight, FileText, Download, Ban, X };

  recherche = '';
  statutFiltre = '';
  typeFiltre = '';
  private pageCourante = 1;

  readonly page = signal<Pagine<Contrat> | null>(null);
  readonly chargement = signal(true);
  readonly modaleOuverte = signal(false);
  readonly envoi = signal(false);
  readonly biens = signal<Property[]>([]);
  readonly clients = signal<Utilisateur[]>([]);
  private minuteur?: ReturnType<typeof setTimeout>;

  nf: {
    property_id: number | null; client_id: number | null;
    visit_id: number | null; type: 'bail' | 'vente';
    montant: number | null; date_debut: string; duree_mois: number | null;
  } = { property_id: null, client_id: null, visit_id: null, type: 'bail', montant: null, date_debut: '', duree_mois: 12 };

  ngOnInit(): void {
    this.charger();

    // Pré-remplissage depuis la page Visites (« Générer le contrat » sur une visite effectuée)
    const q = this.route.snapshot.queryParamMap;
    if (q.get('property_id') && q.get('client_id')) {
      this.nf.property_id = Number(q.get('property_id'));
      this.nf.client_id = Number(q.get('client_id'));
      this.nf.visit_id = q.get('visit_id') ? Number(q.get('visit_id')) : null;
      this.ouvrirModale();
    }
  }

  statutInfo(s: string) {
    return STATUTS[s] ?? { label: s, classe: 'bg-surface text-muted' };
  }

  chercher(): void {
    clearTimeout(this.minuteur);
    this.minuteur = setTimeout(() => { this.pageCourante = 1; this.charger(); }, 300);
  }
  filtrer(): void {
    this.pageCourante = 1;
    this.charger();
  }
  allerPage(n: number): void {
    this.pageCourante = n;
    this.charger();
  }

  charger(): void {
    this.chargement.set(true);
    this.service.lister({
      search: this.recherche, statut: this.statutFiltre, type: this.typeFiltre, page: this.pageCourante,
    }).subscribe({
      next: (p) => { this.page.set(p); this.chargement.set(false); },
      error: () => this.chargement.set(false),
    });
  }

  ouvrirModale(): void {
    this.propertyService.lister({ page: 1 }).subscribe((p) => this.biens.set(p.data));
    this.userService.lister({ role: 'client', page: 1 }).subscribe((p) => this.clients.set(p.data));
    this.modaleOuverte.set(true);
  }

  onProprieteChangee(): void {
    const bien = this.biens().find((b) => b.id === this.nf.property_id);
    if (bien && !this.nf.montant) this.nf.montant = bien.prix;
    if (bien) this.nf.type = bien.transaction === 'vente' ? 'vente' : 'bail';
  }

  valide(): boolean {
    return !!(this.nf.property_id && this.nf.client_id && this.nf.montant && this.nf.date_debut
      && (this.nf.type === 'vente' || this.nf.duree_mois));
  }

  generer(): void {
    if (!this.valide()) return;
    this.envoi.set(true);
    this.service.generer({
      property_id: this.nf.property_id!,
      client_id: this.nf.client_id!,
      visit_id: this.nf.visit_id,
      type: this.nf.type,
      montant: this.nf.montant!,
      date_debut: this.nf.date_debut,
      duree_mois: this.nf.type === 'bail' ? this.nf.duree_mois : null,
    }).subscribe({
      next: (contrat) => {
        this.toastr.success('Contrat généré ! 📄');
        this.modaleOuverte.set(false);
        this.envoi.set(false);
        this.nf = { property_id: null, client_id: null, visit_id: null, type: 'bail', montant: null, date_debut: '', duree_mois: 12 };
        this.charger();
        this.telecharger(contrat);
      },
      error: (err) => {
        const messages = err?.error?.errors
          ? Object.values(err.error.errors).flat().join(' ')
          : (err?.error?.message ?? 'Impossible de générer le contrat.');
        this.toastr.error(messages as string);
        this.envoi.set(false);
      },
    });
  }

  telecharger(c: Contrat): void {
    this.service.telecharger(c.id).subscribe({
      next: (blob) => telechargerBlob(blob, `${c.numero}.pdf`),
      error: () => this.toastr.error('Impossible de télécharger le contrat.'),
    });
  }

  resilier(c: Contrat): void {
    this.service.resilier(c.id).subscribe({
      next: () => { this.toastr.success('Contrat résilié.'); this.charger(); },
      error: () => this.toastr.error('Impossible de résilier le contrat.'),
    });
  }
}
