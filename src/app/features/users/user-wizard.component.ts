import { Component, OnInit, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { UpperCasePipe } from '@angular/common';
import { ActivatedRoute, Router } from '@angular/router';
import { ToastrService } from 'ngx-toastr';
import { UserService } from './user.service';
import {
  LucideAngularModule, Check, ChevronLeft, ChevronRight, X,
  ImagePlus, Lightbulb, Mail, Phone, UserCheck, Eye, EyeOff, Lock,
} from 'lucide-angular';

interface Permission { label: string; detail: string; roles: string[]; }

const PERMISSIONS: Permission[] = [
  { label: 'Tableau de bord', detail: 'Accès au tableau de bord',
    roles: ['agent', 'proprietaire', 'client'] },
  { label: 'Gestion des biens', detail: 'Créer, modifier et supprimer des biens',
    roles: ['agent', 'proprietaire'] },
  { label: 'Gestion des utilisateurs', detail: 'Gérer les utilisateurs et leurs rôles',
    roles: [] },
  { label: 'Gestion des visites', detail: 'Planifier et gérer les visites',
    roles: ['agent', 'client'] },
  { label: 'Rapports et statistiques', detail: 'Accéder aux rapports et statistiques',
    roles: ['agent', 'proprietaire'] },
];

@Component({
  selector: 'app-user-wizard',
  standalone: true,
  imports: [FormsModule, UpperCasePipe, LucideAngularModule],
  template: `
    <h1 class="text-2xl font-extrabold text-ink mb-1">
      {{ idEdition() ? 'Modifier l\\'utilisateur' : 'Ajouter un utilisateur' }}
    </h1>
    <p class="text-sm text-muted mb-5">
      Utilisateurs → {{ idEdition() ? 'Modifier' : 'Ajouter' }} un utilisateur
    </p>

    <!-- ===== Barre d'étapes ===== -->
    <div class="bg-white rounded-2xl shadow-card px-6 py-4 mb-5
                flex items-center gap-2 overflow-x-auto">
      @for (e of etapes; track e; let i = $index) {
        <div class="flex items-center gap-2 shrink-0">
          <span class="w-7 h-7 rounded-full grid place-items-center text-xs font-bold
                       transition-colors"
                [class]="etape() >= i ? 'bg-primary text-white'
                       : 'bg-surface text-muted border border-slate-200'">
            @if (etape() > i) {
              <lucide-icon [img]="ic.Check" [size]="14" />
            } @else { {{ i + 1 }} }
          </span>
          <span class="text-sm font-semibold"
                [class]="etape() >= i ? 'text-ink' : 'text-muted'">{{ e }}</span>
          @if (i < etapes.length - 1) { <span class="w-8 h-px bg-slate-200 mx-1"></span> }
        </div>
      }
    </div>

    <div class="grid lg:grid-cols-3 gap-4">
      <div class="lg:col-span-2">

        <!-- ============ ÉTAPE 1 : Informations personnelles ============ -->
        @if (etape() === 0) {
          <div class="bg-white rounded-2xl shadow-card p-6">
            <h2 class="font-bold text-ink">Informations personnelles</h2>
            <p class="text-xs text-muted mb-5">
              Renseignez les informations personnelles de l'utilisateur
            </p>

            <label class="lbl">Photo de profil</label>
            <label class="flex items-center gap-4 border-2 border-dashed border-slate-200
                          rounded-2xl p-4 cursor-pointer hover:border-primary
                          transition-colors mb-5">
              @if (apercu()) {
                <img [src]="apercu()" class="w-16 h-16 rounded-full object-cover" />
              } @else if (avatarActuel()) {
                <img [src]="avatarActuel()!" class="w-16 h-16 rounded-full object-cover" />
              } @else {
                <span class="w-16 h-16 rounded-full bg-surface grid place-items-center text-muted">
                  <lucide-icon [img]="ic.ImagePlus" [size]="22" />
                </span>
              }
              <div>
                <p class="text-sm font-semibold text-ink">
                  {{ idEdition() ? 'Changer la photo' : 'Cliquez pour télécharger' }}
                </p>
                <p class="text-xs text-muted">PNG, JPG, WEBP (Max. 3 Mo)</p>
              </div>
              <input type="file" accept="image/*" class="hidden"
                     (change)="choisirAvatar($event)" />
            </label>

            <div class="grid sm:grid-cols-2 gap-4 mb-4">
              <div><label class="lbl">Prénom *</label>
                <input [(ngModel)]="f.prenom" placeholder="Entrez le prénom" class="inp" /></div>
              <div><label class="lbl">Nom *</label>
                <input [(ngModel)]="f.nom" placeholder="Entrez le nom" class="inp" /></div>
            </div>

            <div class="grid sm:grid-cols-2 gap-4 mb-4">
              <div><label class="lbl">Email *</label>
                <input type="email" [(ngModel)]="f.email"
                       placeholder="exemple@email.com" class="inp" /></div>
              <div>
                <label class="lbl">Téléphone</label>
                <div class="flex gap-2">
                  <span class="inp !w-20 grid place-items-center text-sm">🇸🇳 +221</span>
                  <input [(ngModel)]="f.phone" placeholder="77 123 45 67" class="inp flex-1" />
                </div>
              </div>
            </div>

            <div class="grid sm:grid-cols-2 gap-4 mb-4">
              <div><label class="lbl">Date de naissance</label>
                <input type="date" [(ngModel)]="f.date_naissance" [max]="aujourdhui"
                       class="inp" /></div>
              <div>
                <label class="lbl">Genre</label>
                <select [(ngModel)]="f.genre" class="inp">
                  <option value="">Sélectionnez le genre</option>
                  <option value="homme">Homme</option>
                  <option value="femme">Femme</option>
                </select>
              </div>
            </div>

            <label class="lbl">Adresse</label>
            <input [(ngModel)]="f.adresse" placeholder="Entrez l'adresse complète"
                   class="inp mb-4" />

            <div class="grid sm:grid-cols-3 gap-4">
              <div><label class="lbl">Pays</label>
                <input [(ngModel)]="f.pays" class="inp" /></div>
              <div><label class="lbl">Ville</label>
                <input [(ngModel)]="f.ville" placeholder="Ex : Dakar" class="inp" /></div>
              <div><label class="lbl">Code postal</label>
                <input [(ngModel)]="f.code_postal" placeholder="Entrez le code postal"
                       class="inp" /></div>
            </div>
          </div>
        }

        <!-- ============ ÉTAPE 2 : Rôle & Permissions ============ -->
        @if (etape() === 1) {
          <div class="bg-white rounded-2xl shadow-card p-6">
            <h2 class="font-bold text-ink">Rôle & Permissions</h2>
            <p class="text-xs text-muted mb-5">
              Sélectionnez le rôle et les permissions de cet utilisateur
            </p>

            <div class="grid sm:grid-cols-2 gap-6">
              <div>
                <label class="lbl">Rôle de l'utilisateur *</label>
                <select [(ngModel)]="f.role" class="inp">
                  <option value="">Sélectionnez un rôle</option>
                  <option value="client">Client</option>
                  <option value="agent">Agent immobilier</option>
                  <option value="proprietaire">Propriétaire</option>
                </select>
                <p class="text-xs text-muted mt-3">
                  Les permissions sont attribuées automatiquement selon le rôle choisi.
                </p>
              </div>

              <div>
                <label class="lbl">Permissions pour ce rôle</label>
                <div class="flex flex-col gap-3 mt-1">
                  @for (p of permissions; track p.label) {
                    <div class="flex items-start gap-3">
                      <span class="w-5 h-5 rounded-md grid place-items-center mt-0.5 shrink-0
                                   transition-colors"
                            [class]="estAccorde(p)
                              ? 'bg-primary text-white'
                              : 'border border-slate-300 text-transparent'">
                        <lucide-icon [img]="ic.Check" [size]="13" />
                      </span>
                      <div>
                        <p class="text-sm font-bold"
                           [class]="estAccorde(p) ? 'text-ink' : 'text-muted'">{{ p.label }}</p>
                        <p class="text-xs text-muted">{{ p.detail }}</p>
                      </div>
                    </div>
                  }
                </div>
              </div>
            </div>
          </div>
        }

        <!-- ============ ÉTAPE 3 : Informations de connexion ============ -->
        @if (etape() === 2) {
          <div class="bg-white rounded-2xl shadow-card p-6">
            <h2 class="font-bold text-ink">Informations de connexion</h2>
            <p class="text-xs text-muted mb-5">
              {{ idEdition()
              ? 'Laissez vide pour conserver le mot de passe actuel'
              : 'Définissez les informations de connexion de l\\'utilisateur' }}
            </p>

            <div class="grid sm:grid-cols-2 gap-6 items-center">
              <div class="hidden sm:grid place-items-center">
                <lucide-icon [img]="ic.Lock" [size]="110" class="text-primary/15" />
              </div>

              <div>
                <label class="lbl">
                  Mot de passe {{ idEdition() ? '(facultatif)' : '*' }}
                </label>
                <div class="relative mb-4">
                  <input [type]="voirMdp() ? 'text' : 'password'" [(ngModel)]="f.password"
                         placeholder="Entrez le mot de passe" class="inp pr-11" />
                  <button (click)="voirMdp.set(!voirMdp())"
                          class="absolute right-3 top-1/2 -translate-y-1/2 text-muted
                                 hover:text-ink transition-colors">
                    <lucide-icon [img]="voirMdp() ? ic.EyeOff : ic.Eye" [size]="17" />
                  </button>
                </div>

                <label class="lbl">Confirmer le mot de passe</label>
                <div class="relative mb-2">
                  <input [type]="voirMdp() ? 'text' : 'password'"
                         [(ngModel)]="f.password_confirmation"
                         placeholder="Confirmez le mot de passe" class="inp pr-11" />
                </div>
                @if (f.password_confirmation && f.password !== f.password_confirmation) {
                  <p class="text-xs text-danger font-semibold mb-3">
                    Les mots de passe ne correspondent pas.
                  </p>
                }

                @if (!idEdition()) {
                  <div class="flex items-center justify-between gap-3 bg-surface rounded-xl p-4 mt-3">
                    <div>
                      <p class="text-sm font-bold text-ink">Envoyer les identifiants par email</p>
                      <p class="text-xs text-muted">
                        Un email contenant les identifiants sera envoyé à l'utilisateur.
                      </p>
                    </div>
                    <button (click)="f.envoyer_email = !f.envoyer_email"
                            class="relative w-11 h-6 rounded-full transition-colors shrink-0"
                            [class]="f.envoyer_email ? 'bg-primary' : 'bg-slate-300'">
                      <span class="absolute top-0.5 w-5 h-5 rounded-full bg-white shadow
                                   transition-all"
                            [class]="f.envoyer_email ? 'left-[1.35rem]' : 'left-0.5'"></span>
                    </button>
                  </div>
                }
              </div>
            </div>
          </div>
        }

        <!-- ============ ÉTAPE 4 : Confirmation ============ -->
        @if (etape() === 3) {
          <div class="bg-white rounded-2xl shadow-card p-6">
            <h2 class="font-bold text-ink mb-4">Confirmation</h2>
            <div class="flex items-center gap-4 mb-5">
              @if (apercu()) {
                <img [src]="apercu()" class="w-14 h-14 rounded-full object-cover" />
              } @else if (avatarActuel()) {
                <img [src]="avatarActuel()!" class="w-14 h-14 rounded-full object-cover" />
              } @else {
                <span class="w-14 h-14 rounded-full bg-primary-soft text-primary font-bold
                             grid place-items-center">
                  {{ ((f.prenom[0] ?? '') + (f.nom[0] ?? '')) | uppercase }}
                </span>
              }
              <div>
                <p class="font-extrabold text-ink">{{ f.prenom }} {{ f.nom }}</p>
                <p class="text-sm text-muted capitalize">{{ f.role || '—' }}</p>
              </div>
            </div>
            <dl class="text-sm flex flex-col gap-2.5">
              <div class="flex justify-between"><dt class="text-muted">Email</dt>
                <dd class="font-semibold text-ink">{{ f.email || '—' }}</dd></div>
              <div class="flex justify-between"><dt class="text-muted">Téléphone</dt>
                <dd class="font-semibold text-ink">
                  {{ f.phone ? '+221 ' + f.phone : '—' }}</dd></div>
              <div class="flex justify-between"><dt class="text-muted">Genre / Naissance</dt>
                <dd class="font-semibold text-ink capitalize">
                  {{ f.genre || '—' }} · {{ f.date_naissance || '—' }}</dd></div>
              <div class="flex justify-between"><dt class="text-muted">Ville</dt>
                <dd class="font-semibold text-ink">{{ f.ville || '—' }}, {{ f.pays }}</dd></div>
              @if (idEdition()) {
                <div class="flex justify-between"><dt class="text-muted">Mot de passe</dt>
                  <dd class="font-semibold text-ink">
                    {{ f.password ? 'Modifié' : 'Inchangé' }}</dd></div>
              } @else {
                <div class="flex justify-between"><dt class="text-muted">Identifiants par email</dt>
                  <dd class="font-semibold text-ink">{{ f.envoyer_email ? 'Oui' : 'Non' }}</dd></div>
              }
            </dl>
            <button (click)="enregistrer()" [disabled]="envoi()"
                    class="w-full mt-6 py-3 rounded-xl bg-primary text-white font-bold text-sm
                           shadow-card hover:bg-primary-dark transition-all
                           disabled:opacity-50 disabled:cursor-wait">
              {{ envoi() ? 'Enregistrement…'
              : idEdition() ? '✓ Mettre à jour l\\'utilisateur' : '✓ Créer l\\'utilisateur' }}
            </button>
          </div>
        }

        <!-- ===== Navigation ===== -->
        <div class="flex justify-between mt-5 mb-8">
          <button (click)="etape() === 0 ? annuler() : etape.set(etape() - 1)"
                  class="flex items-center gap-1.5 px-5 py-2.5 rounded-xl border border-slate-200
                         text-sm font-semibold text-muted hover:border-ink hover:text-ink
                         transition-colors">
            <lucide-icon [img]="ic.ChevronLeft" [size]="16" />
            {{ etape() === 0 ? 'Annuler' : 'Précédent' }}
          </button>
          @if (etape() < 3) {
            <button (click)="suivant()" [disabled]="!etapeValide()"
                    class="flex items-center gap-1.5 px-5 py-2.5 rounded-xl bg-primary text-white
                           text-sm font-bold shadow-card hover:bg-primary-dark transition-all
                           disabled:opacity-50 disabled:cursor-not-allowed">
              Suivant <lucide-icon [img]="ic.ChevronRight" [size]="16" />
            </button>
          }
        </div>
      </div>

      <!-- ===== Panneau Conseils ===== -->
      <div>
        <div class="bg-white rounded-2xl shadow-card p-6 sticky top-20">
          <h3 class="font-bold text-ink flex items-center gap-2 mb-3">
            <lucide-icon [img]="ic.Lightbulb" [size]="16" class="text-primary" /> Conseils
          </h3>
          <p class="text-xs text-muted mb-4">
            Assurez-vous d'entrer des informations correctes pour permettre à l'utilisateur
            d'accéder à la plateforme.
          </p>
          <ul class="flex flex-col gap-3 text-xs font-semibold text-ink">
            <li class="flex items-center gap-2">
              <lucide-icon [img]="ic.Mail" [size]="14" class="text-primary" />
              Utilisez une adresse email valide
            </li>
            <li class="flex items-center gap-2">
              <lucide-icon [img]="ic.Phone" [size]="14" class="text-primary" />
              Vérifiez le numéro de téléphone
            </li>
            <li class="flex items-center gap-2">
              <lucide-icon [img]="ic.UserCheck" [size]="14" class="text-primary" />
              Attribuez le bon rôle
            </li>
            <li class="flex items-center gap-2">
              <lucide-icon [img]="ic.Check" [size]="14" class="text-primary" />
              Les champs marqués * sont obligatoires
            </li>
          </ul>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .lbl { display: block; font-size: 11px; font-weight: 700; color: var(--color-muted);
      text-transform: uppercase; letter-spacing: .05em; margin-bottom: 6px; }
    .inp { width: 100%; box-sizing: border-box; padding: 10px 14px; border-radius: 12px;
      border: 1px solid #E2E8F0; background: var(--color-surface); font-size: 14px;
      color: var(--color-ink); outline: none; }
    .inp:focus { box-shadow: 0 0 0 2px var(--color-primary); }
    :host-context(.dark) .inp { border-color: #334155; }
  `],
})
export class UserWizardComponent implements OnInit {
  private service = inject(UserService);
  private toastr = inject(ToastrService);
  private router = inject(Router);
  private route = inject(ActivatedRoute);

  readonly ic = { Check, ChevronLeft, ChevronRight, X, ImagePlus, Lightbulb,
    Mail, Phone, UserCheck, Eye, EyeOff, Lock };
  readonly etapes = ['Informations personnelles', 'Rôle & Permissions',
    'Informations de connexion', 'Confirmation'];
  readonly permissions = PERMISSIONS;
  readonly aujourdhui = new Date().toISOString().split('T')[0];

  readonly etape = signal(0);
  readonly envoi = signal(false);
  readonly apercu = signal<string | null>(null);
  readonly voirMdp = signal(false);
  readonly idEdition = signal<number | null>(null);
  readonly avatarActuel = signal<string | null>(null);
  private fichierAvatar: File | null = null;

  f = {
    prenom: '', nom: '', email: '', phone: '',
    date_naissance: '', genre: '', adresse: '',
    pays: 'Sénégal', ville: '', code_postal: '',
    role: '', password: '', password_confirmation: '',
    envoyer_email: true,
  };

  ngOnInit(): void {
    const id = this.route.snapshot.paramMap.get('id');
    if (!id) return;

    this.idEdition.set(+id);
    this.service.obtenir(+id).subscribe(u => {
      const [prenom, ...reste] = u.name.split(' ');
      this.f = {
        prenom,
        nom: reste.join(' '),
        email: u.email,
        phone: (u.phone ?? '').replace('+221 ', ''),
        date_naissance: u.date_naissance ?? '',
        genre: u.genre ?? '',
        adresse: u.adresse ?? '',
        pays: u.pays ?? 'Sénégal',
        ville: u.ville ?? '',
        code_postal: u.code_postal ?? '',
        role: u.role ?? '',
        password: '',
        password_confirmation: '',
        envoyer_email: false,
      };
      this.avatarActuel.set(u.avatar);
    });
  }

  estAccorde(p: Permission): boolean {
    return !!this.f.role && p.roles.includes(this.f.role);
  }

  etapeValide(): boolean {
    switch (this.etape()) {
      case 0: return !!(this.f.prenom.trim() && this.f.nom.trim() && this.f.email.trim());
      case 1: return !!this.f.role;
      case 2:
        if (this.idEdition() && !this.f.password) return true;
        return this.f.password.length >= 6
          && this.f.password === this.f.password_confirmation;
      default: return true;
    }
  }

  suivant(): void {
    if (this.etapeValide()) this.etape.set(this.etape() + 1);
  }

  annuler(): void {
    this.router.navigate(['/admin/utilisateurs']);
  }

  choisirAvatar(e: Event): void {
    const fichier = (e.target as HTMLInputElement).files?.[0];
    if (!fichier) return;
    this.fichierAvatar = fichier;
    const lecteur = new FileReader();
    lecteur.onload = () => this.apercu.set(lecteur.result as string);
    lecteur.readAsDataURL(fichier);
  }

  enregistrer(): void {
    this.envoi.set(true);
    const fd = new FormData();
    fd.append('prenom', this.f.prenom);
    fd.append('nom', this.f.nom);
    fd.append('email', this.f.email);
    fd.append('role', this.f.role);
    fd.append('envoyer_email', this.f.envoyer_email ? '1' : '0');
    fd.append('pays', this.f.pays);
    if (this.f.password) {
      fd.append('password', this.f.password);
      fd.append('password_confirmation', this.f.password_confirmation);
    }
    if (this.f.phone) fd.append('phone', '+221 ' + this.f.phone);
    if (this.f.date_naissance) fd.append('date_naissance', this.f.date_naissance);
    if (this.f.genre) fd.append('genre', this.f.genre);
    if (this.f.adresse) fd.append('adresse', this.f.adresse);
    if (this.f.ville) fd.append('ville', this.f.ville);
    if (this.f.code_postal) fd.append('code_postal', this.f.code_postal);
    if (this.fichierAvatar) fd.append('avatar', this.fichierAvatar);

    const requete = this.idEdition()
      ? this.service.modifier(this.idEdition()!, fd)
      : this.service.creer(fd);

    requete.subscribe({
      next: () => {
        this.toastr.success(this.idEdition()
          ? 'Utilisateur mis à jour ! ✏️'
          : 'Utilisateur créé avec succès ! 👤');
        this.router.navigate(['/admin/utilisateurs']);
      },
      error: (err) => {
        const messages = err?.error?.errors
          ? Object.values(err.error.errors).flat().join(' ')
          : err?.error?.message ?? 'Opération impossible.';
        this.toastr.error(messages as string);
        this.envoi.set(false);
      },
    });
  }
}
