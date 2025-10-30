import { Component, computed, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { AuthService } from '../core/auth/auth.service';

// Modules stock existants
import { StockListComponent } from '../modules/stock/stock-list.component';
import { StockInventaireComponent } from '../modules/stock/stock-inventaire.component';
import { StockImportComponent } from '../modules/stock/stock-import.component';
import { StockEvolutionComponent } from '../modules/stock/stock-evolution.component';

@Component({
  selector: 'app-stock-dashboard-page',
  standalone: true,
  imports: [
    CommonModule,
    StockListComponent,
    StockInventaireComponent,
    StockImportComponent,
    StockEvolutionComponent
  ],
  template: `
  <section style="padding:16px">
    <header style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:12px;">
      <h2 style="margin:0">Stocks</h2>
      <div style="display:flex; gap:8px; align-items:center;">
        <span style="font-size:12px; color:#6b7280;">
          Connecté : <strong>{{ username() }}</strong> — rôle <strong>{{ role() }}</strong>
        </span>
        <span [style.background]="isAdmin() ? '#ecfeff' : '#eef2ff'"
              [style.color]="isAdmin() ? '#0e7490' : '#3730a3'"
              style="font-size:12px; padding:4px 8px; border-radius:999px;">
          {{ isAdmin() ? 'ADMIN' : 'OPERATOR' }}
        </span>
      </div>
    </header>

    <div style="display:grid; grid-template-columns: 1fr; gap:16px; margin-top:16px;">
      <!-- Lecture (tous rôles autorisés par la route) -->
      <app-stock-inventaire></app-stock-inventaire>
      <app-stock-list></app-stock-list>
      <app-stock-evolution></app-stock-evolution>

      <!-- Administration (réservé admin visuellement ; la route reste protégée par guards rôles) -->
      <div *ngIf="isAdmin()" style="border-top:1px solid #e5e7eb; padding-top:12px;">
        <h3 style="margin:0 0 8px 0;">Administration</h3>
        <app-stock-import></app-stock-import>
      </div>

      <!-- Message si operator -->
      <div *ngIf="!isAdmin()" style="margin-top:4px; color:#6b7280; font-size:13px;">
        Vous êtes en lecture seule. Contactez un administrateur pour importer des mouvements.
      </div>
    </div>
  </section>
  `
})
export class StockDashboardPage {
  private auth = inject(AuthService);

  role = computed(() => this.auth.role() ?? '—');
  username = computed(() => this.auth.user()?.email ?? 'Invité');
  isAdmin = computed(() => this.auth.role() === 'admin');
}
