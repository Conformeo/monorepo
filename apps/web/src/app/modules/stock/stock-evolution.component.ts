import { 
  Component, 
  OnInit, 
  OnDestroy, 
  inject, 
  signal, 
  ViewChild, 
  ElementRef, 
  AfterViewInit // ⭐️ NOUVEAU: Ajout de AfterViewInit
} from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { StockService, StockItem } from './stock.service';
import 'chartjs-adapter-date-fns';
import {
  Chart,
  ChartConfiguration,
  LineController,
  LineElement,
  PointElement,
  CategoryScale,
  LinearScale,
  Filler,
  Tooltip,
  Legend,
} from 'chart.js';

Chart.register(
  LineController,
  LineElement,
  PointElement,
  CategoryScale,
  LinearScale,
  Filler,
  Tooltip,
  Legend
);


// ⭐️ Définition d'un type strict pour les points (pour la clarté et le typage)
type TimeSeriesPoint = { x: Date; y: number };

@Component({
  selector: 'app-stock-evolution',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
  <section style="padding:1rem">
    <div style="display:flex; align-items:center; gap:12px; flex-wrap:wrap;">
      <h2 style="margin:0;">Évolution du stock dans le temps</h2>
      <button (click)="toggle()" style="padding:6px 10px; border-radius:8px; border:1px solid #e5e7eb;">
        {{ show() ? 'Masquer' : 'Afficher' }} la courbe
      </button>
      
      <select [(ngModel)]="selectedChantier" (change)="renderChart()" style="padding:6px 8px; border-radius:8px; border:1px solid #e5e7eb;">
        <option value="">Tous les chantiers</option>
        <option *ngFor="let c of chantiers()" [value]="c">{{ c }}</option>
      </select>
    </div>

    <div *ngIf="show()" style="margin-top:16px; border:1px solid #e5e7eb; border-radius:12px; padding:12px;">
      <canvas #lineCanvas></canvas>
    </div>

    <p *ngIf="!show()" style="margin-top:8px; color:#6b7280;">Graphique masqué pour améliorer la lisibilité</p>
  </section>
  `
})
export class StockEvolutionComponent implements OnInit, AfterViewInit, OnDestroy { // ⭐️ Implémente AfterViewInit
  private service = inject(StockService);
  
  // ⭐️ Utilisation de 'static: false' car l'élément est dans un *ngIf
  @ViewChild('lineCanvas', { static: false }) lineCanvas?: ElementRef<HTMLCanvasElement>;
  
  // ⭐️ Typage générique pour la chart, utilisant le type de point défini
  private chart?: Chart<'line', TimeSeriesPoint[]>;

  items = signal<StockItem[]>([]);
  selectedChantier = '';
  show = signal(true);
  chantiers = signal<string[]>([]);

  // Le service charge les données, mais on ne crée pas encore le graphique.
  ngOnInit() {
    this.service.getAll().subscribe(items => {
      this.items.set(items);
      const chantiers = Array.from(new Set(items.map(i => i.chantier).filter(Boolean))) as string[];
      this.chantiers.set(chantiers);
    });
  }
  
  // ⭐️ La première tentative de rendu doit se faire ici
  ngAfterViewInit() {
    // On attend que les données soient chargées
    if (this.items().length > 0) {
      this.renderChart();
    }
  }

  ngOnDestroy() {
    this.destroyChart();
  }

  toggle() {
    this.show.set(!this.show());
    // Le graphique sera rendu automatiquement par le *ngIf et l'appel dans ngAfterViewInit
    // après le next cycle de détection de changements si show() passe à true.
    // Cependant, pour être réactif immédiatement, on garde le renderChart() ici
    if (this.show()) {
      // Pour forcer l'attente du canvas après le *ngIf
      setTimeout(() => this.renderChart(), 0); 
    } else {
      this.destroyChart();
    }
  }

  private destroyChart() {
    this.chart?.destroy();
    this.chart = undefined;
  }

  renderChart() {
    if (!this.show() || !this.lineCanvas) return;
    this.destroyChart();

    const ctx = this.lineCanvas.nativeElement.getContext('2d');
    if (!ctx) return; // ⭐️ Vérification ajoutée pour le contexte non-null

    const filtered = this.selectedChantier
      ? this.items().filter(i => i.chantier === this.selectedChantier)
      : this.items();

    if (!filtered.length) return;

    // Ordonner chronologiquement
    const sorted = filtered.sort((a, b) => +new Date(a.created_at ?? 0) - +new Date(b.created_at ?? 0));

    // Calcul du cumul global
    let cumul = 0;
    const points: TimeSeriesPoint[] = sorted.map(r => { // ⭐️ Typage du tableau de points
      cumul += r.mouvement === 'entrée' ? r.quantite : -r.quantite;
      return { x: new Date(r.created_at ?? Date.now()), y: cumul };
    });

    // ⭐️ Typage explicite de la configuration
    const chartConfig: ChartConfiguration<'line', TimeSeriesPoint[]> = {
      type: 'line',
      data: {
        datasets: [{
          label: `Stock cumulé ${this.selectedChantier || '(tous les chantiers)'}`,
          data: points,
          fill: true,
          borderWidth: 2,
          tension: 0.2
        }]
      },
      options: {
        responsive: true,
        scales: {
          // Votre configuration pour l'axe 'time' est correcte et résout l'erreur de typage !
          x: { type: 'time', time: { unit: 'day' }, title: { display: true, text: 'Date' } }, 
          y: { beginAtZero: true, title: { display: true, text: 'Stock cumulé' } }
        },
        plugins: {
          legend: { position: 'bottom' },
          title: { display: false }
        }
      }
    };
    
    // Création du graphique avec le typage strict
    this.chart = new Chart(ctx, chartConfig);
  }
}