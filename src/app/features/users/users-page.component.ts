import { Component, OnInit, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { ToastrService } from 'ngx-toastr';
import { UserService, Utilisateur, UserStats } from './user.service';
import { Pagine } from '../properties/property.service';
import {
  LucideAngularModule,
  Search,
  ChevronLeft,
  ChevronRight,
  Plus,
  Pencil,
  Trash2,
  UserCheck,
  Home,
  User,
  Shield,
} from 'lucide-angular';

const BADGES: Record<string, string> = {
  admin: 'bg-primary-soft text-primary',
  agent: 'bg-warning/10 text-warning',
  proprietaire: 'bg-purple-100 text-purple-600',
  client: 'bg-success/10 text-success',
};

@Component({
  selector: 'app-users-page',
  standalone: true,
  imports: [FormsModule, RouterLink, LucideAngularModule],
  template: `
    <!-- ---- En-tête ---- -->
    <header class="mb-6 flex items-end justify-between flex-wrap gap-3">
      <div>
        <h1 class="text-2xl font-extrabold text-ink">Utilisateurs</h1>
        <p class="text-sm text-muted mt-0.5">{{ stats()?.total ?? 0 }} comptes sur la plateforme</p>
      </div>
      <a
        routerLink="/admin/utilisateurs/nouveau"
        class="flex items-center gap-2 px-4 py-2 rounded-full bg-primary text-white
                text-sm font-semibold shadow-card hover:bg-primary-dark transition-colors"
      >
        <lucide-icon [img]="ic.Plus" [size]="16" /> Ajouter un utilisateur
      </a>
    </header>

    <!-- ---- Stats par rôle ---- -->
    @if (stats(); as s) {
      <section
        class="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-5"
        style="animation: apparaitre .3s ease both"
      >
        @for (c of cartesStats(s); track c.label) {
          <div class="bg-white rounded-2xl shadow-card p-4 flex items-center gap-3">
            <span class="w-11 h-11 rounded-xl grid place-items-center" [class]="c.fond">
              <lucide-icon [img]="c.icone" [size]="20" [class]="c.couleur" />
            </span>
            <div>
              <p class="text-xl font-extrabold text-ink">{{ c.valeur }}</p>
              <p class="text-xs font-semibold text-muted">{{ c.label }}</p>
            </div>
          </div>
        }
      </section>
    }

    <!-- ---- Filtres ---- -->
    <div class="bg-white rounded-2xl shadow-card p-4 mb-5 flex flex-wrap items-center gap-3">
      <div
        class="flex items-center gap-2 bg-surface border border-slate-200
                  rounded-full px-4 py-2 flex-1 min-w-52"
      >
        <lucide-icon [img]="ic.Search" [size]="16" class="text-muted" />
        <input
          type="text"
          [(ngModel)]="recherche"
          (ngModelChange)="chercher()"
          placeholder="Nom, email…"
          class="bg-transparent outline-none text-sm w-full placeholder:text-muted text-ink"
        />
      </div>
      <select
        [(ngModel)]="role"
        (ngModelChange)="chercher()"
        class="px-4 py-2 rounded-full border border-slate-200 bg-surface
                     text-sm font-semibold text-ink outline-none"
      >
        <option value="">Tous les rôles</option>
        <option value="admin">Admin</option>
        <option value="agent">Agent</option>
        <option value="proprietaire">Propriétaire</option>
        <option value="client">Client</option>
      </select>
    </div>

    <!-- ---- Table ---- -->
    @if (chargement()) {
      <p class="text-muted">Chargement…</p>
    } @else if (page(); as p) {
      <div
        class="bg-white rounded-2xl shadow-card overflow-hidden"
        style="animation: apparaitre .3s ease both"
      >
        <table class="w-full text-sm">
          <thead>
            <tr class="border-b border-surface">
              <th class="th">Utilisateur</th>
              <th class="th hidden md:table-cell">Téléphone</th>
              <th class="th hidden sm:table-cell">Rôle</th>
              <th class="th hidden lg:table-cell">Inscrit le</th>
              <th class="th">Statut</th>
              <th class="th text-right">Actions</th>
            </tr>
          </thead>
          <tbody>
            @for (u of p.data; track u.id) {
              <tr
                class="border-b border-surface last:border-0 hover:bg-surface/60
                         transition-colors"
              >
                <td class="td">
                  <div class="flex items-center gap-3">
                    @if (u.avatar) {
                      <img
                        [src]="u.avatar"
                        [alt]="u.name"
                        class="w-9 h-9 rounded-full object-cover shrink-0"
                      />
                    } @else {
                      <span
                        class="w-9 h-9 rounded-full bg-primary-soft text-primary font-bold
                                   grid place-items-center text-xs shrink-0"
                      >
                        {{ initiales(u.name) }}
                      </span>
                    }
                    <div class="min-w-0">
                      <p class="font-bold text-ink truncate">{{ u.name }}</p>
                      <p class="text-xs text-muted truncate">{{ u.email }}</p>
                    </div>
                  </div>
                </td>
                <td class="td hidden md:table-cell text-muted">{{ u.phone ?? '—' }}</td>
                <td class="td hidden sm:table-cell">
                  <span
                    class="px-2.5 py-1 rounded-full text-xs font-bold capitalize"
                    [class]="badge(u.role)"
                  >
                    {{ u.role ?? '—' }}
                  </span>
                </td>
                <td class="td hidden lg:table-cell text-muted">{{ u.created_at }}</td>
                <td class="td">
                  <button
                    (click)="basculer(u)"
                    [disabled]="u.role === 'admin'"
                    class="interrupteur"
                    [class]="u.is_active ? 'bg-success' : 'bg-slate-300'"
                    [title]="u.is_active ? 'Désactiver' : 'Activer'"
                  >
                    <span class="pastille" [class]="u.is_active ? 'left-5' : 'left-0.5'"></span>
                  </button>
                </td>
                <td class="td text-right whitespace-nowrap">
                  <a
                    [routerLink]="['/admin/utilisateurs', u.id, 'modifier']"
                    [class.pointer-events-none]="u.role === 'admin'"
                    [class.opacity-30]="u.role === 'admin'"
                    class="inline-block p-2 rounded-lg text-muted hover:bg-primary-soft
                            hover:text-primary transition-colors"
                    title="Modifier"
                  >
                    <lucide-icon [img]="ic.Pencil" [size]="16" />
                  </a>
                  <button
                    (click)="suppressionId.set(u.id)"
                    [disabled]="u.role === 'admin'"
                    class="p-2 rounded-lg text-muted hover:bg-danger/10 hover:text-danger
                                 transition-colors disabled:opacity-30 disabled:cursor-not-allowed"
                    title="Supprimer"
                  >
                    <lucide-icon [img]="ic.Trash2" [size]="16" />
                  </button>
                </td>
              </tr>
            } @empty {
              <tr>
                <td colspan="6" class="td text-center text-muted py-8">
                  Aucun utilisateur ne correspond.
                </td>
              </tr>
            }
          </tbody>
        </table>
      </div>

      <!-- ---- Pagination ---- -->
      @if (p.last_page > 1) {
        <div class="flex items-center justify-center gap-3 mt-5 mb-8">
          <button
            (click)="allerPage(p.current_page - 1)"
            [disabled]="p.current_page <= 1"
            class="p-2 rounded-full bg-white shadow-card text-ink
                         disabled:opacity-40 hover:bg-primary-soft transition-colors"
          >
            <lucide-icon [img]="ic.ChevronLeft" [size]="18" />
          </button>
          <span class="text-sm font-semibold text-muted">
            Page {{ p.current_page }} / {{ p.last_page }}
          </span>
          <button
            (click)="allerPage(p.current_page + 1)"
            [disabled]="p.current_page >= p.last_page"
            class="p-2 rounded-full bg-white shadow-card text-ink
                         disabled:opacity-40 hover:bg-primary-soft transition-colors"
          >
            <lucide-icon [img]="ic.ChevronRight" [size]="18" />
          </button>
        </div>
      }
    }

    <!-- ---- Confirmation de suppression ---- -->
    @if (suppressionId()) {
      <div
        class="fixed inset-0 z-50 bg-primary-dark/40 backdrop-blur-sm
                  grid place-items-center p-4"
        (click)="suppressionId.set(null)"
      >
        <div
          class="bg-white rounded-3xl shadow-card-hover p-7 max-w-sm w-full text-center"
          (click)="$event.stopPropagation()"
        >
          <span
            class="w-14 h-14 rounded-full bg-danger/10 text-danger grid place-items-center
                       mx-auto mb-4"
          >
            <lucide-icon [img]="ic.Trash2" [size]="24" />
          </span>
          <h3 class="font-extrabold text-ink text-lg">Supprimer cet utilisateur ?</h3>
          <p class="text-sm text-muted mt-1 mb-6">Cette action est définitive.</p>
          <div class="flex gap-3">
            <button
              (click)="suppressionId.set(null)"
              class="flex-1 py-2.5 rounded-xl border border-slate-200 text-sm font-semibold
                           text-muted hover:border-ink hover:text-ink transition-colors"
            >
              Annuler
            </button>
            <button
              (click)="confirmerSuppression()"
              class="flex-1 py-2.5 rounded-xl bg-danger text-white text-sm font-bold
                           hover:bg-red-600 transition-colors"
            >
              Supprimer
            </button>
          </div>
        </div>
      </div>
    }
  `,
  styles: [
    `
      .th {
        text-align: left;
        padding: 14px 16px;
        font-size: 11px;
        font-weight: 700;
        text-transform: uppercase;
        letter-spacing: 0.05em;
        color: var(--color-muted);
      }
      .th.text-right {
        text-align: right;
      }
      .td {
        padding: 12px 16px;
      }
      .interrupteur {
        position: relative;
        width: 2.5rem;
        height: 1.375rem;
        border-radius: 999px;
        transition: background-color 0.2s;
      }
      .interrupteur:disabled {
        opacity: 0.4;
        cursor: not-allowed;
      }
      .pastille {
        position: absolute;
        top: 2px;
        width: 1.125rem;
        height: 1.125rem;
        border-radius: 50%;
        background: #fff;
        box-shadow: 0 1px 3px rgb(0 0 0 / 0.25);
        transition: left 0.2s;
      }
      @keyframes apparaitre {
        from {
          opacity: 0;
          transform: translateY(10px);
        }
        to {
          opacity: 1;
          transform: translateY(0);
        }
      }
    `,
  ],
})
export class UsersPageComponent implements OnInit {
  private service = inject(UserService);
  private toastr = inject(ToastrService);

  readonly ic = { Search, ChevronLeft, ChevronRight, Plus, Pencil, Trash2 };

  recherche = '';
  role = '';
  private pageCourante = 1;
  private minuteur?: ReturnType<typeof setTimeout>;

  readonly page = signal<Pagine<Utilisateur> | null>(null);
  readonly stats = signal<UserStats | null>(null);
  readonly chargement = signal(true);
  readonly suppressionId = signal<number | null>(null);

  ngOnInit(): void {
    this.charger();
    this.chargerStats();
  }

  cartesStats(s: UserStats) {
    return [
      {
        label: 'Clients',
        valeur: s.clients,
        icone: User,
        fond: 'bg-success/10',
        couleur: 'text-success',
      },
      {
        label: 'Agents',
        valeur: s.agents,
        icone: UserCheck,
        fond: 'bg-warning/10',
        couleur: 'text-warning',
      },
      {
        label: 'Propriétaires',
        valeur: s.proprietaires,
        icone: Home,
        fond: 'bg-purple-100',
        couleur: 'text-purple-600',
      },
      {
        label: 'Admins',
        valeur: s.admins,
        icone: Shield,
        fond: 'bg-primary-soft',
        couleur: 'text-primary',
      },
    ];
  }

  chercher(): void {
    clearTimeout(this.minuteur);
    this.minuteur = setTimeout(() => {
      this.pageCourante = 1;
      this.charger();
    }, 300);
  }

  allerPage(n: number): void {
    this.pageCourante = n;
    this.charger();
  }

  charger(): void {
    this.chargement.set(true);
    this.service
      .lister({
        search: this.recherche,
        role: this.role,
        page: this.pageCourante,
      })
      .subscribe({
        next: (p) => {
          this.page.set(p);
          this.chargement.set(false);
        },
        error: () => this.chargement.set(false),
      });
  }

  chargerStats(): void {
    this.service.stats().subscribe((s) => this.stats.set(s));
  }

  basculer(u: Utilisateur): void {
    this.service.basculerActif(u.id).subscribe({
      next: (r) => {
        u.is_active = r.is_active;
        this.toastr.success(r.is_active ? 'Compte activé.' : 'Compte désactivé.');
      },
      error: (err) => this.toastr.error(err?.error?.message ?? 'Action impossible.'),
    });
  }

  confirmerSuppression(): void {
    const id = this.suppressionId();
    if (!id) return;
    this.service.supprimer(id).subscribe({
      next: () => {
        this.toastr.success('Utilisateur supprimé.');
        this.suppressionId.set(null);
        this.charger();
        this.chargerStats();
      },
      error: (err) => {
        this.toastr.error(err?.error?.message ?? 'Impossible de supprimer.');
        this.suppressionId.set(null);
      },
    });
  }

  initiales(nom: string): string {
    return nom
      .split(' ')
      .map((m) => m[0])
      .join('')
      .slice(0, 2)
      .toUpperCase();
  }

  badge(role: string | null): string {
    return BADGES[role ?? ''] ?? 'bg-surface text-muted';
  }
}
