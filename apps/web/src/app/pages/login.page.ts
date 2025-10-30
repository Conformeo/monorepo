import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { AuthService } from '../core/auth/auth.service';
import { ToastService } from '../shared/toast.service'; // ✅

@Component({
  selector: 'app-login-page',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  template: `
    <div style="max-width:360px; margin:60px auto;">
      <h2>Connexion</h2>
      <form [formGroup]="form" (ngSubmit)="submit()">
        <div style="display:flex; flex-direction:column; gap:8px;">
          <input formControlName="username" placeholder="Email" />
          <input formControlName="password" type="password" placeholder="Mot de passe" />
          <button type="submit" [disabled]="form.invalid || loading">
            {{ loading ? 'Connexion…' : 'Se connecter' }}
          </button>
          <div *ngIf="error" style="color:#ef4444; font-size:13px;">{{ error }}</div>
        </div>
      </form>
    </div>
  `
})
export class LoginPage {
  private fb = inject(FormBuilder);
  private auth = inject(AuthService);
  private toast = inject(ToastService); // ✅

  loading = false;
  error = '';

  form = this.fb.group({
    username: ['', [Validators.required]],
    password: ['', [Validators.required]],
  });

  submit() {
    if (this.form.invalid) return;
    this.loading = true;
    this.error = '';

    this.auth.login(this.form.value as any).subscribe({
      next: () => {
        this.loading = false;
        this.toast.success('Connexion réussie', 'Bienvenue 👋'); // ✅
        location.href = '/';
      },
      error: (err) => {
        this.loading = false;
        const msg = err?.error?.detail || 'Échec de connexion';
        this.error = msg;
        this.toast.error(msg, 'Impossible de se connecter'); // ✅
      }
    });
  }
}
