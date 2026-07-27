import { Component, OnInit, inject, signal } from '@angular/core';
import { DatePipe, DecimalPipe } from '@angular/common';
import { ToastrService } from 'ngx-toastr';
import { ClientService, ContratClient } from './client.service';
import { Pagine } from '../properties/property.service';
import { telechargerBlob } from '../contracts/contract.service';
import { LucideAngularModule, FileText, ChevronLeft, ChevronRight, Download } from 'lucide-angular';

const STATUTS: Record<string, { label: string; classe: string }> = {
  actif:   { label: 'Actif',   classe: 'bg-success/10 text-success' },
  resilie: { label: 'Résilié', classe: 'bg-danger/10 text-danger' },
};

@Component({
  selector: 'app-mes-contrats-client',
  standalone: true,
  imports: [DatePipe, DecimalPipe, LucideAngularModule],
  template: `
    <header class="mb-6">
      <h1 class="text-2xl font-extrabold text-ink">Mes contrats</h1>
      <p class="text-sm text-muted mt-0.5">Vos contrats de bail ou de vente</p>
    </header>

    @if (chargement()) {
      <p class="text-muted">Chargement…</p>
    } @else if (page(); as p) {
      @if (p.data.length === 0) {
        <div class="bg-white rounded-2xl shadow-card p-12 text-center">
          <lucide-icon [img]="ic.FileText" [size]="40" class="text-muted mx-auto mb-3" />
          <p class="text-muted">Aucun contrat pour le moment.</p>
        </div>
      } @else {
        <div class="bg-white rounded-2xl shadow-card overflow-hidden" style="animation: apparaitre .3s ease both">
          <table class="w-full text-sm">
            <thead>
              <tr class="border-b border-surface">
                <th class="th">N° contrat</th>
                <th class="th hidden md:table-cell">Bien</th>
                <th class="th">Type</th>
                <th class="th">Montant</th>
                <th class="th">Statut</th>
                <th class="th hidden lg:table-cell">Date d'effet</th>
                <th class="th text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              @for (c of p.data; track c.id) {
                <tr class="border-b border-surface last:border-0 hover:bg-surface/60 transition-colors">
                  <td class="td font-bold text-primary">{{ c.numero }}</td>
                  <td class="td hidden md:table-cell text-muted truncate max-w-36">{{ c.property?.titre ?? '—' }}</td>
                  <td class="td capitalize">{{ c.type }}</td>
                  <td class="td font-extrabold text-ink tabular-nums">{{ c.montant | number:'1.0-0' }}</td>
                  <td class="td">
                    <span class="text-xs font-bold px-2.5 py-1 rounded-full" [class]="statutInfo(c.statut).classe">
                      {{ statutInfo(c.statut).label }}
                    </span>
                  </td>
                  <td class="td hidden lg:table-cell text-muted">{{ c.date_debut | date:'dd/MM/yyyy' }}</td>
                  <td class="td text-right">
                    <button (click)="telecharger(c)" title="Télécharger le PDF"
                            class="p-2 rounded-lg text-muted hover:bg-primary-soft hover:text-primary transition-colors">
                      <lucide-icon [img]="ic.Download" [size]="16" />
                    </button>
                  </td>
                </tr>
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
    }
  `,
  styles: [`
    .th { text-align: left; padding: 14px 16px; font-size: 11px; font-weight: 700;
      text-transform: uppercase; letter-spacing: .05em; color: var(--color-muted); }
    .th.text-right { text-align: right; }
    .td { padding: 12px 16px; }
    @keyframes apparaitre { from { opacity: 0; transform: translateY(10px); } to { opacity: 1; transform: translateY(0); } }
  `],
})
export class MesContratsClientComponent implements OnInit {
  private service = inject(ClientService);
  private toastr = inject(ToastrService);

  readonly ic = { FileText, ChevronLeft, ChevronRight, Download };
  private pageCourante = 1;

  readonly page = signal<Pagine<ContratClient> | null>(null);
  readonly chargement = signal(true);

  ngOnInit(): void {
    this.charger();
  }

  statutInfo(s: string) {
    return STATUTS[s] ?? { label: s, classe: 'bg-surface text-muted' };
  }

  allerPage(n: number): void {
    this.pageCourante = n;
    this.charger();
  }

  charger(): void {
    this.chargement.set(true);
    this.service.contrats(this.pageCourante).subscribe({
      next: (p) => { this.page.set(p); this.chargement.set(false); },
      error: () => this.chargement.set(false),
    });
  }

  telecharger(c: ContratClient): void {
    this.service.telechargerContrat(c.id).subscribe({
      next: (blob) => telechargerBlob(blob, `${c.numero}.pdf`),
      error: () => this.toastr.error('Impossible de télécharger le contrat.'),
    });
  }
}
