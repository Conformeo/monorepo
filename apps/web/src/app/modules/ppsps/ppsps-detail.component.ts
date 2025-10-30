import { Component, inject, signal } from '@angular/core';
import { PpspsService, PPSPS } from './ppsps.service';
import { CommonModule } from '@angular/common';

// ⭐️ IMPORTATIONS NÉCESSAIRES POUR LA CORRECTION
import { FormsModule } from '@angular/forms'; // 1. Pour [(ngModel)]
import { JsonPipe } from '@angular/common';   // 2. Pour le pipe | json

@Component({
  selector: 'app-ppsps-detail',
  standalone: true,
  // ⭐️ AJOUT DE FormsModule et JsonPipe aux imports
  imports: [CommonModule, FormsModule, JsonPipe], 
  template: `
  <section style="padding:1rem">
    <h2>Détail PPSPS</h2>
    <input [(ngModel)]="id" placeholder="ID" type="number" /> <button (click)="load()">Charger</button>
    <pre *ngIf="ppsps()">{{ ppsps() | json }}</pre>
  </section>
  `
})
export class PpspsDetailComponent {
  private service = inject(PpspsService);
  ppsps = signal<PPSPS | null>(null);
  
  // 💡 Bonne pratique : utiliser un signal pour l'ID si celui-ci est utilisé dans un pipe 'async' ou un effet
  // ou laisser la variable simple si elle n'est utilisée que dans le 'load'
  // Si vous gardez la variable simple, assurez-vous de convertir la valeur en nombre
  id: number | null = 1; // Initialisation en nombre, mais peut être nullé par le formulaire

  load() {
    // ⭐️ S'assurer que 'id' est un nombre valide avant de l'utiliser
    if (this.id !== null) { 
      this.service.getById(this.id).subscribe({
        next: p => this.ppsps.set(p),
        error: _ => {
          this.ppsps.set(null); // Réinitialiser en cas d'erreur
          alert(`PPSPS avec ID ${this.id} non trouvé`);
        }
      });
    } else {
       alert('Veuillez entrer un ID valide.');
    }
  }
}