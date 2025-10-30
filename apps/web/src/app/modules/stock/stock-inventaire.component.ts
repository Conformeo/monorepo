import { Component, inject, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { StockService, InventaireRow } from './stock.service';

@Component({
  selector: 'app-stock-inventaire',
  standalone: true,
  imports: [CommonModule],
  template: `
  <section style="padding:1rem">
    <div style="display:flex; align-items:center; gap:12px; flex-wrap:wrap;">
      <h2 style="margin:0;">Inventaire Net (par article et chantier)</h2>
      <button (click)="refresh()">🔄 Rafraîchir</button>
      <button (click)="export()">⬇️ Export CSV</button>
    </div>

    <table *ngIf="items().length" style="width:100%; margin-top:12px; border-collapse: collapse;">
      <thead style="background:#f9fafb; border-bottom:2px solid #e5e7eb;">
        <tr>
          <th style="text-align:left; padding:6px;">Chantier</th>
          <th style="text-align:left; padding:6px;">Article</th>
          <th style="text-align:left; padding:6px;">Catégorie</th>
          <th style="text-align:right; padding:6px;">Stock net</th>
        </tr>
      </thead>
      <tbody>
        <tr *ngFor="let i of items()" [style.color]="i.stock_net < 0 ? '#dc2626' : '#111827'">
          <td style="padding:6px;">{{ i.chantier }}</td>
          <td style="padding:6px;">{{ i.nom }}</td>
          <td style="padding:6px;">{{ i.categorie }}</td>
          <td style="padding:6px; text-align:right;">{{ i.stock_net }}</td>
        </tr>
      </tbody>
    </table>

    <p *ngIf="!items().length" style="margin-top:12px; color:#6b7280;">Aucun mouvement enregistré.</p>
  </section>
  `
})
export class StockInventaireComponent implements OnInit {
  private service = inject(StockService);
  items = signal<InventaireRow[]>([]);

  ngOnInit() { this.refresh(); }

  refresh() {
    // ✅ utilise la bonne méthode exposée par le service
    this.service.getInventaire().subscribe((r: InventaireRow[]) => this.items.set(r));
  }

  export() {
    this.service.downloadInventaireCsv().subscribe((blob: Blob) => {
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'inventaire_net.csv';
      a.click();
      URL.revokeObjectURL(url);
    });
  }
}
