import { Routes } from '@angular/router';
import { authGuard, roleGuard } from './core/guards/role.guard';

export const routes: Routes = [
  // ---- Espace public (visiteurs) ----
  {
    path: '',
    loadComponent: () =>
      import('./layouts/public-layout.component').then((m) => m.PublicLayoutComponent),
    children: [
      { path: '', pathMatch: 'full', redirectTo: 'accueil' },
      {
        path: 'accueil',
        loadComponent: () =>
          import('./features/public/home.component').then((m) => m.HomeComponent),
      },
      {
        path: 'biens',
        loadComponent: () =>
          import('./features/public/catalog.component').then((m) => m.CatalogComponent),
      },
      {
        path: 'biens/:id',
        loadComponent: () =>
          import('./features/public/bien-detail.component').then((m) => m.BienDetailComponent),
      },
      {
        path: 'confier-mon-bien',
        loadComponent: () =>
          import('./features/public/confier-bien.component').then((m) => m.ConfierBienComponent),
      },
      {
        path: 'a-propos',
        loadComponent: () =>
          import('./features/public/about.component').then((m) => m.AboutComponent),
      },
      {
        path: 'contact',
        loadComponent: () =>
          import('./features/public/contact.component').then((m) => m.ContactComponent),
      },

    ],
  },

  // ---- Connexion / Inscription ----
  {
    path: 'login',
    loadComponent: () => import('./features/auth/login.component').then((m) => m.LoginComponent),
  },
  {
    path: 'register',
    loadComponent: () =>
      import('./features/auth/register.component').then((m) => m.RegisterComponent),
  },

  // ---- Espace admin ----
  {
    path: 'admin',
    canActivate: [authGuard, roleGuard('admin')],
    loadComponent: () =>
      import('./layouts/main-layout.component').then((m) => m.MainLayoutComponent),
    children: [
      { path: '', pathMatch: 'full', redirectTo: 'dashboard' },
      {
        path: 'dashboard',
        loadComponent: () =>
          import('./features/dashboard-admin/dashboard-admin.component').then(
            (m) => m.DashboardAdminComponent,
          ),
      },
      {
        path: 'biens',
        loadComponent: () =>
          import('./features/properties/properties-page.component').then(
            (m) => m.PropertiesPageComponent,
          ),
      },
      {
        path: 'biens/nouveau',
        loadComponent: () =>
          import('./features/properties/property-wizard.component').then(
            (m) => m.PropertyWizardComponent,
          ),
      },
      {
        path: 'biens/:id/modifier',
        loadComponent: () =>
          import('./features/properties/property-wizard.component').then(
            (m) => m.PropertyWizardComponent,
          ),
      },
      {
        path: 'biens/:id',
        loadComponent: () =>
          import('./features/properties/property-detail.component').then(
            (m) => m.PropertyDetailComponent,
          ),
      },
      {
        path: 'utilisateurs',
        loadComponent: () =>
          import('./features/users/users-page.component').then((m) => m.UsersPageComponent),
      },
      {
        path: 'utilisateurs/nouveau',
        loadComponent: () =>
          import('./features/users/user-wizard.component').then((m) => m.UserWizardComponent),
      },
      {
        path: 'utilisateurs/:id/modifier',
        loadComponent: () =>
          import('./features/users/user-wizard.component').then((m) => m.UserWizardComponent),
      },
      {
        path: 'visites',
        loadComponent: () =>
          import('./features/visits/visits-page.component').then((m) => m.VisitsPageComponent),
      },
      {
        path: 'transactions',
        loadComponent: () =>
          import('./features/payments/payments-page.component').then(
            (m) => m.PaymentsPageComponent,
          ),
      },
      {
        path: 'contrats',
        loadComponent: () =>
          import('./features/contracts/contracts-page.component').then(
            (m) => m.ContractsPageComponent,
          ),
      },
    ],
  },

  // ---- Espace propriétaire ----
  {
    path: 'proprietaire',
    canActivate: [authGuard, roleGuard('proprietaire')],
    loadComponent: () =>
      import('./layouts/proprietaire-layout.component').then((m) => m.ProprietaireLayoutComponent),
    children: [
      { path: '', pathMatch: 'full', redirectTo: 'dashboard' },
      {
        path: 'dashboard',
        loadComponent: () =>
          import('./features/proprietaire/proprietaire-dashboard.component').then(
            (m) => m.ProprietaireDashboardComponent,
          ),
      },
      {
        path: 'biens',
        loadComponent: () =>
          import('./features/proprietaire/mes-biens.component').then((m) => m.MesBiensComponent),
      },
      {
        path: 'biens/nouveau',
        loadComponent: () =>
          import('./features/proprietaire/mon-bien-wizard.component').then(
            (m) => m.MonBienWizardComponent,
          ),
      },
      {
        path: 'biens/:id/modifier',
        loadComponent: () =>
          import('./features/proprietaire/mon-bien-wizard.component').then(
            (m) => m.MonBienWizardComponent,
          ),
      },
      {
        // Évite le clic mort depuis « Mes biens »
        path: 'biens/:id',
        loadComponent: () =>
          import('./features/properties/property-detail.component').then(
            (m) => m.PropertyDetailComponent,
          ),
      },
      {
        path: 'visites',
        loadComponent: () =>
          import('./features/proprietaire/mes-visites.component').then(
            (m) => m.MesVisitesComponent,
          ),
      },
      {
        path: 'paiements',
        loadComponent: () =>
          import('./features/proprietaire/mes-paiements.component').then(
            (m) => m.MesPaiementsComponent,
          ),
      },
      {
        path: 'contrats',
        loadComponent: () =>
          import('./features/proprietaire/mes-contrats.component').then(
            (m) => m.MesContratsComponent,
          ),
      },
    ],
  },

  // ---- Espace agent ----
  {
    path: 'agent',
    canActivate: [authGuard, roleGuard('agent')],
    loadComponent: () =>
      import('./layouts/agent-layout.component').then((m) => m.AgentLayoutComponent),
    children: [
      { path: '', pathMatch: 'full', redirectTo: 'dashboard' },
      {
        path: 'dashboard',
        loadComponent: () =>
          import('./features/agent/agent-dashboard.component').then(
            (m) => m.AgentDashboardComponent,
          ),
      },
      {
        path: 'biens',
        loadComponent: () =>
          import('./features/agent/agent-biens.component').then((m) => m.AgentBiensComponent),
      },
      {
        // Évite le clic mort depuis « Mes biens gérés »
        path: 'biens/:id',
        loadComponent: () =>
          import('./features/properties/property-detail.component').then(
            (m) => m.PropertyDetailComponent,
          ),
      },
      {
        path: 'planning',
        loadComponent: () =>
          import('./features/agent/agent-planning.component').then((m) => m.AgentPlanningComponent),
      },
      {
        path: 'visites',
        loadComponent: () =>
          import('./features/agent/agent-visites.component').then((m) => m.AgentVisitesComponent),
      },
    ],
  },

  // ---- Espace client ----
  {
    path: 'client',
    canActivate: [authGuard, roleGuard('client')],
    loadComponent: () =>
      import('./layouts/client-layout.component').then((m) => m.ClientLayoutComponent),
    children: [
      { path: '', pathMatch: 'full', redirectTo: 'dashboard' },
      {
        path: 'dashboard',
        loadComponent: () =>
          import('./features/client/client-dashboard.component').then(
            (m) => m.ClientDashboardComponent,
          ),
      },
      {
        path: 'favoris',
        loadComponent: () =>
          import('./features/client/mes-favoris.component').then((m) => m.MesFavorisComponent),
      },
      {
        path: 'visites',
        loadComponent: () =>
          import('./features/client/mes-visites-client.component').then(
            (m) => m.MesVisitesClientComponent,
          ),
      },
      {
        path: 'transactions',
        loadComponent: () =>
          import('./features/client/mes-paiements-client.component').then(
            (m) => m.MesPaiementsClientComponent,
          ),
      },
      {
        path: 'contrats',
        loadComponent: () =>
          import('./features/client/mes-contrats-client.component').then(
            (m) => m.MesContratsClientComponent,
          ),
      },
    ],
  },

  // ---- Redirection par défaut ----
  { path: '**', redirectTo: '' },
];
