import { Component, inject } from '@angular/core';
import { FormBuilder, Validators, ReactiveFormsModule, FormGroup, FormControl } from '@angular/forms';
import { StockService } from './stock.service';
import { CommonModule } from '@angular/common';

// ⚠️ (Simulez l'importation de votre type ici)
// Assurez-vous d'importer ou de définir ce type dans votre projet :
export interface StockItemCreate {
  chantier: string;
  nom: string;
  categorie: string;
  quantite: number;
  mouvement: "entrée" | "sortie";
}

@Component({
  selector: 'app-stock-form',
  standalone: true,
  imports: [ReactiveFormsModule, CommonModule],
  template: `
  <section style="padding:1rem">
    <h2>Nouvel élément de stock</h2>
    <form [formGroup]="form" (ngSubmit)="submit()">
      <div class="form-group">
        <label>Chantier :</label>
        <input formControlName="chantier" />
        <p *ngIf="form.controls.chantier.hasError('required') && form.controls.chantier.touched" class="error-message">Le chantier est requis.</p>
      </div>
      
      <div class="form-group">
        <label>Nom :</label>
        <input formControlName="nom" />
        <p *ngIf="form.controls.nom.hasError('required') && form.controls.nom.touched" class="error-message">Le nom est requis.</p>
      </div>

      <div class="form-group">
        <label>Catégorie :</label>
        <input formControlName="categorie" />
      </div>

      <div class="form-group">
        <label>Quantité :</label>
        <input type="number" formControlName="quantite" min="1" />
        <p *ngIf="form.controls.quantite.hasError('required') && form.controls.quantite.touched" class="error-message">La quantité est requise.</p>
      </div>

      <div class="form-group">
        <label>Mouvement :</label>
        <select formControlName="mouvement">
          <option value="entrée">Entrée</option>
          <option value="sortie">Sortie</option>
        </select>
      </div>
      
      <button type="submit" [disabled]="form.invalid">Ajouter</button>
    </form>
    <p *ngIf="message">{{ message }}</p>
  </section>
  `,
  styles: [`
    .form-group { margin-bottom: 1rem; }
    .error-message { color: red; font-size: 0.8em; }
    label { display: block; }
    input, select { padding: 0.5rem; border: 1px solid #ccc; }
  `]
})
export class StockFormComponent {
  private fb = inject(FormBuilder);
  private service = inject(StockService);
  message = '';

  // ⭐️ CORRECTION 1 : Utilisation de nonNullable.group et typage strict
  // Cela garantit que toutes les valeurs de `form.getRawValue()` seront `string` ou `number` (non-nulles)
  form = this.fb.nonNullable.group({
    chantier: ['', [Validators.required]],
    nom: ['', [Validators.required]],
    categorie: ['Divers'],
    quantite: [1, [Validators.required, Validators.min(1)]], // Ajout d'un Validators.min(1)
    mouvement: ['entrée', [Validators.required]]
  }) as FormGroup<{
    // Pour un typage encore plus strict, on utilise la forme générique de FormGroup
    chantier: FormControl<string>;
    nom: FormControl<string>;
    categorie: FormControl<string>;
    quantite: FormControl<number>;
    mouvement: FormControl<string>;
  }>;


  submit() {
    // ⭐️ BONNE PRATIQUE : Marquer tous les champs comme touchés pour afficher les erreurs
    this.form.markAllAsTouched(); 
    
    if (this.form.valid) {
      // ⭐️ CORRECTION 2 : Utilisation de getRawValue() pour obtenir un objet sans null/undefined.
      // Le type est maintenant compatible avec StockItemCreate.
      const payload = this.form.getRawValue(); 

      // On s'assure que le payload correspond au type attendu par le service
      this.service.create(payload as StockItemCreate).subscribe({
        next: () => {
          this.message = '✅ Élément ajouté !'; 
          // ⭐️ CORRECTION 3 : Le reset doit inclure toutes les valeurs du FormGroup non-nullable
          this.form.reset({
            chantier: '',
            nom: '',
            categorie: 'Divers',
            quantite: 1,
            mouvement: 'entrée'
          });
          // On marque le formulaire comme non touché pour masquer les messages d'erreur après le reset
          this.form.markAsUntouched(); 
        },
        error: (err) => {
          console.error("Erreur API:", err);
          this.message = '❌ Erreur lors de l’ajout';
        }
      });
    }
  }
}