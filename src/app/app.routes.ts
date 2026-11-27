import { Routes } from '@angular/router';
import { authGuard } from './core/guards/auth.guard';

export const routes: Routes = [
  // Auth (blank layout) — matched before the layout shells
  { path: 'login', loadComponent: () => import('./pages/public/login.component').then((m) => m.LoginPageComponent) },
  { path: 'registro', loadComponent: () => import('./pages/public/register.component').then((m) => m.RegisterPageComponent) },

  // App (guarded, sidebar layout)
  {
    path: 'app',
    canActivate: [authGuard],
    loadComponent: () => import('./components/layout/app-layout.component').then((m) => m.AppLayoutComponent),
    children: [
      { path: '', pathMatch: 'full', loadComponent: () => import('./pages/app/dashboard.component').then((m) => m.DashboardPageComponent) },
      { path: 'processos', loadComponent: () => import('./pages/app/cases.component').then((m) => m.CasesPageComponent) },
      { path: 'prazos', loadComponent: () => import('./pages/app/deadlines.component').then((m) => m.DeadlinesPageComponent) },
      { path: 'audiencias', loadComponent: () => import('./pages/app/hearings.component').then((m) => m.HearingsPageComponent) },
      { path: 'clientes', loadComponent: () => import('./pages/app/clients.component').then((m) => m.ClientsPageComponent) },
      { path: 'financeiro', loadComponent: () => import('./pages/app/finance.component').then((m) => m.FinancePageComponent) },
      { path: 'configuracoes', loadComponent: () => import('./pages/app/settings.component').then((m) => m.SettingsPageComponent) },
    ],
  },

  // Public site (navbar + footer)
  {
    path: '',
    loadComponent: () => import('./components/layout/public-layout.component').then((m) => m.PublicLayoutComponent),
    children: [
      { path: '', pathMatch: 'full', loadComponent: () => import('./pages/public/home.component').then((m) => m.HomePageComponent) },
      { path: 'areas', loadComponent: () => import('./pages/public/areas.component').then((m) => m.AreasPageComponent) },
      { path: 'equipe', loadComponent: () => import('./pages/public/team.component').then((m) => m.TeamPageComponent) },
      { path: 'sobre', loadComponent: () => import('./pages/public/about.component').then((m) => m.AboutPageComponent) },
      { path: 'contato', loadComponent: () => import('./pages/public/contact.component').then((m) => m.ContactPageComponent) },
    ],
  },

  // 404
  { path: '**', loadComponent: () => import('./pages/app/not-found.component').then((m) => m.NotFoundPageComponent) },
];
