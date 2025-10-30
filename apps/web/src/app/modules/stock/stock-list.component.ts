import { Component, inject, OnInit, signal, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { StockService, StockItem } from './stock.service';
import { FormsModule } from '@angular/forms';

@Component({
  selector: 'app-stock-list',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
  <section style="padding:1rem">
    <div style="display:flex; align-items:center; gap:12px; flex-wrap:wrap;">
      <h2 style="margin:0">Stock - Liste</h2>
      <select [(ngModel)]="selectedSite" (change)="noop()" style="padding:6px 8px; border-radius:8px; border:1px solid #e5e7eb;">
        <option value="">Tous les chantiers</option>
        <option *ngFor="let c of chantiers()" [value]="c">{{ c }}</option>
      </select>
      <button (click)="refresh()">🔄 Rafraîchir</button>
    </div>

    <ul>
      <li *ngFor="let s of filtered()">
        {{s.id}} – {{s.nom}} ({{s.categorie}}) : {{s.quantite}} ({{s.mouvement}}) [{{s.chantier}}]
      </li>
    </ul>
    <p *ngIf="filtered().length === 0">Aucun élément pour {{ selectedSite || 'tous les chantiers' }}</p>
  </section>
  `
})
export class StockListComponent implements OnInit {
  private service = inject(StockService);
  items = signal<StockItem[]>([]);
  selectedSite = '';
  chantiers = computed(() => Array.from(new Set(this.items().map(i => i.chantier).filter(Boolean))).sort());
  filtered  = computed(() => this.selectedSite ? this.items().filter(i => i.chantier === this.selectedSite) : this.items());

  ngOnInit() { this.refresh(); }
  refresh() { this.service.getAll().subscribe(r => this.items.set(r)); }
  noop() {}
}
