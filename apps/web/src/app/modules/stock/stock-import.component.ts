import { Component, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { StockService, ImportResult } from './stock.service';

@Component({
  selector: 'app-stock-import',
  standalone: true,
  imports: [CommonModule],
  template: `
  <section style="padding:1rem">
    <h2>Import CSV (Stock)</h2>

    <input type="file" (change)="onFile($event)" accept=".csv,text/csv" />
    <button (click)="upload()" [disabled]="!file || loading()">Importer</button>
    <span *ngIf="loading()" style="margin-left:8px; color:#6b7280;">Import en cours…</span>

    <div *ngIf="result() as res" style="margin-top:8px">
      <p>✅ Créés: <strong>{{ res.created }}</strong></p>
      <div *ngIf="res.errors?.length">
        <p>⚠️ Erreurs: {{ res.errors.length }}</p>
        <ul>
          <li *ngFor="let e of res.errors">
            Ligne {{ e.line }} — {{ e.error }}
          </li>
        </ul>
      </div>
    </div>

    <p *ngIf="msg()" style="margin-top:8px; color:#dc2626;">{{ msg() }}</p>

    <details style="margin-top:8px">
      <summary>Format CSV attendu</summary>
      <pre>chantier,nom,categorie,quantite,mouvement
Chantier A,Perceuse,Outils,2,entrée
Chantier A,Gants,EPI,5,sortie</pre>
    </details>
  </section>
  `
})
export class StockImportComponent {
  private service = inject(StockService);

  file: File | null = null;
  result = signal<ImportResult | null>(null);
  loading = signal(false);
  msg = signal('');

  onFile(e: Event) {
    const input = e.target as HTMLInputElement;
    const f = input.files?.[0] ?? null;
    this.msg.set('');
    this.result.set(null);

    if (f && !/\.csv$/i.test(f.name)) {
      this.msg.set('Veuillez sélectionner un fichier .csv');
      this.file = null;
      return;
    }
    this.file = f;
  }

  upload() {
    if (!this.file || this.loading()) return;

    this.result.set(null);
    this.msg.set('');
    this.loading.set(true);

    this.service.uploadCsv(this.file).subscribe({
      next: (r) => { this.result.set(r); this.loading.set(false); },
      error: (err) => {
        this.loading.set(false);
        this.result.set({
          created: 0,
          errors: [{
            line: 0, // <- number, pas string
            error: err?.error?.detail || 'Erreur inconnue',
            row: {}
          }]
        });
      }
    });
  }
}
