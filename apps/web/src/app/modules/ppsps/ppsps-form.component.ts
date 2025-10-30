import { Component, inject } from '@angular/core';
import { FormBuilder, Validators, ReactiveFormsModule, FormGroup, FormControl } from '@angular/forms';
import { PpspsService } from './ppsps.service';
import { CommonModule } from '@angular/common';

// ⚠️ Assurez-vous que ce type est défini dans votre projet et importable
interface PPSPSCreate {
  chantier: string;
  responsable: string;
}

@Component({
  selector: 'app-ppsps-form',
  standalone: true,
  imports: [ReactiveFormsModule, CommonModule],
  template: `
  <section style="padding:1rem">
    <h2>Nouveau PPSPS</h2>
    
    <form [formGroup]="form" (ngSubmit)="submit()">
      <div class="form-field">
        <label for="chantier">Chantier :</label>
        <input id="chantier" formControlName="chantier" required />
        <p *ngIf="form.controls.chantier.errors?.['required'] && form.controls.chantier.touched" 
           class="error-message">Le chantier est requis.</p>
      </div>

      <div class="form-field">
        <label for="responsable">Responsable :</label>
        <input id="responsable" formControlName="responsable" required />
        <p *ngIf="form.controls.responsable.errors?.['required'] && form.controls.responsable.touched" 
           class="error-message">Le responsable est requis.</p>
      </div>
      
      <button type="submit" [disabled]="form.invalid">Créer PPSPS</button>
    </form>
    
    <p *ngIf="message">{{ message }}</p>
  </section>
  `,
  styles: [`
    .form-field { margin-bottom: 1rem; }
    label { display: block; margin-bottom: 0.3rem; font-weight: bold; }
    input { width: 100%; padding: 0.5rem; border: 1px solid #ccc; border-radius: 4px; }
    .error-message { color: red; font-size: 0.8em; margin-top: 0.2rem; }
  `]
})
export class PpspsFormComponent {
  private fb = inject(FormBuilder);
  private service = inject(PpspsService);
  message = '';

  // ⭐️ Typage strict du FormGroup pour correspondre au modèle attendu (PPSPSCreate)
  form = this.fb.nonNullable.group({
    chantier: ['', [Validators.required]],
    responsable: ['', [Validators.required]]
  }) as FormGroup<{ 
      chantier: FormControl<string>; 
      responsable: FormControl<string>; 
  }>;
  
  submit() {
    // Marque les champs comme 'touchés' pour déclencher l'affichage des erreurs
    this.form.markAllAsTouched(); 
    
    if (this.form.valid) {
      // ⭐️ Utilisation de getRawValue() pour obtenir toutes les valeurs du formulaire
      // Si le formulaire est bien typé, ceci est compatible avec PPSPSCreate
      const payload: PPSPSCreate = this.form.getRawValue();

      this.service.create(payload).subscribe({
        next: () => {
          this.message = '✅ PPSPS créé avec succès';
          this.form.reset({ chantier: '', responsable: '' }); // Reset avec valeurs initiales pour la non-nullabilité
        },
        error: (err) => {
          console.error("Erreur API:", err);
          this.message = '❌ Une erreur est survenue lors de la création du PPSPS.';
        }
      });
    }
  }
}