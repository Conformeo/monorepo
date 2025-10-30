import { Component, OnInit, OnDestroy, inject, signal, computed, ViewChild, ElementRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms'; 
import { StockService, StockItem } from './stock.service';
import {
  Chart,
  ArcElement,
  DoughnutController,
  BarController,
  BarElement,
  CategoryScale,
  LinearScale,
  Tooltip,
  Legend,
} from 'chart.js';

Chart.register(
  ArcElement,
  DoughnutController,
  BarController,
  BarElement,
  CategoryScale,
  LinearScale,
  Tooltip,
  Legend
);


@Component({
  selector: 'app-stock-dashboard',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
  <section style="padding:1rem">
    <div style="display:flex; align-items:center; gap:12px; flex-wrap:wrap;">
      <h2 style="margin:0">Dashboard Stock</h2>
      <select [(ngModel)]="selectedSite" (change)="renderCharts()" style="padding:6px 8px; border-radius:8px; border:1px solid #e5e7eb;">
        <option value="">Tous les chantiers</option>
        <option *ngFor="let c of chantiers()" [value]="c">{{ c }}</option>
      </select>
      <button (click)="refresh()">🔄 Rafraîchir</button>
    </div>

    <div style="display:grid; grid-template-columns: repeat(auto-fit, minmax(260px, 1fr)); gap:16px; margin-top:12px;">
      <div style="padding:12px; border:1px solid #e5e7eb; border-radius:12px;">
        <div style="font-size:12px; color:#6b7280">Total mouvements</div>
        <div style="font-weight:700; font-size:20px">{{ totalMouvements() }}</div>
        <div style="font-size:12px; color:#6b7280">({{ labelScope() }})</div>
      </div>
      <div style="padding:12px; border:1px solid #e5e7eb; border-radius:12px;">
        <div style="font-size:12px; color:#6b7280">Quantités entrées</div>
        <div style="font-weight:700; font-size:20px">{{ totalEntrees() }}</div>
      </div>
      <div style="padding:12px; border:1px solid #e5e7eb; border-radius:12px;">
        <div style="font-size:12px; color:#6b7280">Quantités sorties</div>
        <div style="font-weight:700; font-size:20px">{{ totalSorties() }}</div>
      </div>
    </div>

    <div style="display:grid; grid-template-columns: repeat(auto-fit, minmax(320px, 1fr)); gap:24px; margin-top:16px;">
      <div style="border:1px solid #e5e7eb; border-radius:12px; padding:12px;">
        <h3 style="margin:4px 0 12px 0; font-size:16px;">Entrées vs Sorties (quantités)</h3>
        <canvas #donutCanvas></canvas>
      </div>
      <div style="border:1px solid #e5e7eb; border-radius:12px; padding:12px;">
        <h3 style="margin:4px 0 12px 0; font-size:16px;">Stock net par catégorie</h3>
        <canvas #barCanvas></canvas>
      </div>
    </div>

    <p *ngIf="filtered().length === 0" style="margin-top:12px; color:#6b7280;">
      Aucune donnée pour {{ selectedSite || 'tous les chantiers' }}.
    </p>
  </section>
  `
})
export class StockDashboardComponent implements OnInit, OnDestroy {
  private service = inject(StockService);
  items = signal<StockItem[]>([]);
  selectedSite: string = '';

  chantiers = computed(() => {
    const set = new Set<string>();
    for (const i of this.items()) if (i.chantier?.trim()) set.add(i.chantier.trim());
    return Array.from(set).sort();
  });

  filtered = computed(() =>
    this.selectedSite ? this.items().filter(i => i.chantier === this.selectedSite) : this.items()
  );

  totalMouvements = computed(() => this.filtered().length);
  totalEntrees = computed(() =>
    this.filtered().filter(i => i.mouvement === 'entrée').reduce((s, x) => s + (x.quantite || 0), 0)
  );
  totalSorties = computed(() =>
    this.filtered().filter(i => i.mouvement === 'sortie').reduce((s, x) => s + (x.quantite || 0), 0)
  );
  labelScope = computed(() => (this.selectedSite ? this.selectedSite : 'tous les chantiers'));

  @ViewChild('donutCanvas', { static: true }) donutCanvas!: ElementRef<HTMLCanvasElement>;
  @ViewChild('barCanvas',  { static: true }) barCanvas!:  ElementRef<HTMLCanvasElement>;
  private donutChart?: Chart;
  private barChart?: Chart;

  ngOnInit() { this.refresh(); }
  ngOnDestroy() { this.destroyCharts(); }

  refresh() {
    this.service.getAll().subscribe(items => {
      this.items.set(items || []);
      // si le chantier sélectionné n'existe plus, reset
      if (this.selectedSite && !this.chantiers().includes(this.selectedSite)) this.selectedSite = '';
      this.renderCharts();
    });
  }

  private destroyCharts() { this.donutChart?.destroy(); this.barChart?.destroy(); }

  renderCharts() {
    this.destroyCharts();

    // Donut
    this.donutChart = new Chart(this.donutCanvas.nativeElement.getContext('2d')!, {
      type: 'doughnut',
      data: {
        labels: ['Entrées', 'Sorties'],
        datasets: [{ data: [this.totalEntrees(), this.totalSorties()] }]
      },
      options: { responsive: true, plugins: { legend: { position: 'bottom' } }, cutout: '60%' }
    });

    // Barres (stock net par catégorie)
    const byCat = new Map<string, number>();
    for (const i of this.filtered()) {
      const cat = i.categorie || 'Divers';
      const delta = i.mouvement === 'entrée' ? (i.quantite || 0) : -(i.quantite || 0);
      byCat.set(cat, (byCat.get(cat) || 0) + delta);
    }
    const labels = Array.from(byCat.keys());
    const data = labels.map(k => byCat.get(k) || 0);

    this.barChart = new Chart(this.barCanvas.nativeElement.getContext('2d')!, {
      type: 'bar',
      data: { labels, datasets: [{ label: 'Stock net (Qté)', data }] },
      options: { responsive: true, plugins: { legend: { display: false } }, scales: { y: { beginAtZero: true } } }
    });
  }
}
