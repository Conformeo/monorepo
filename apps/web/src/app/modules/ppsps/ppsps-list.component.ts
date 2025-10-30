import { Component, inject, OnInit, signal, computed } from '@angular/core';
import { PpspsService, PPSPS } from './ppsps.service';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-ppsps-list',
  standalone: true,
  imports: [CommonModule],
  template: `
  <section style="padding:1rem">
    <h2>PPSPS - Liste</h2>

    <div style="display:flex; gap:8px; align-items:center; margin-bottom:8px">
      <button (click)="refresh()">🔄 Rafraîchir</button>
      <button (click)="csv()">⬇️ Export CSV</button>
    </div>

    <!-- Mini dashboard -->
    <div style="display:flex; gap:24px; margin:12px 0">
      <div style="padding:8px 12px; border:1px solid #e5e7eb; border-radius:8px;">
        <div style="font-size:12px; color:#6b7280">Total</div>
        <div style="font-weight:700">{{ total() }}</div>
      </div>
      <div style="padding:8px 12px; border:1px solid #e5e7eb; border-radius:8px;">
        <div style="font-size:12px; color:#6b7280">Brouillons</div>
        <div style="font-weight:700">{{ brouillons() }}</div>
      </div>
      <div style="padding:8px 12px; border:1px solid #e5e7eb; border-radius:8px;">
        <div style="font-size:12px; color:#6b7280">Validés</div>
        <div style="font-weight:700">{{ valides() }}</div>
      </div>
    </div>

    <ul>
      <li *ngFor="let p of ppsps()">
        {{p.id}} – {{p.chantier}} ({{p.responsable}}) [{{p.etat}}]
        <button (click)="pdf(p.id)">📄 Télécharger PDF</button>
      </li>
    </ul>

    <p *ngIf="ppsps().length === 0">Aucun PPSPS pour le moment.</p>
  </section>
  `
})
export class PpspsListComponent implements OnInit {
  private service = inject(PpspsService);
  ppsps = signal<PPSPS[]>([]);
  total = computed(() => this.ppsps().length);
  brouillons = computed(() => this.ppsps().filter(p => p.etat === 'brouillon').length);
  valides = computed(() => this.ppsps().filter(p => p.etat === 'validé').length);

  ngOnInit() { this.refresh(); }
  refresh() { this.service.getAll().subscribe(r => this.ppsps.set(r)); }

  pdf(id: number) {
    this.service.downloadPdf(id).subscribe(blob => {
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a'); a.href = url; a.download = `ppsps_${id}.pdf`; a.click();
      URL.revokeObjectURL(url);
    });
  }

  csv() {
    this.service.downloadCsv().subscribe(blob => {
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a'); a.href = url; a.download = 'ppsps.csv'; a.click();
      URL.revokeObjectURL(url);
    });
  }
}
