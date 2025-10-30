import { Component, computed, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterLink } from '@angular/router';
import { AuthService } from '../core/auth/auth.service';

@Component({
  selector: 'app-forbidden-page',
  standalone: true,
  imports: [CommonModule, RouterLink],
  template: `
  <section style="min-height:70vh; display:grid; place-items:center; padding:24px">
    <div style="max-width:520px; text-align:center; padding:24px; border:1px solid #e5e7eb; border-radius:16px;">
      <div style="font-size:48px; line-height:1; margin-bottom:8px;">🚫</div>
      <h1 style="margin:0 0 4px 0;">Accès refusé</h1>
      <p style="margin:0; color:#6b7280;">
        Vous n’avez pas les droits suffisants pour accéder à cette page.
      </p>

      <div *ngIf="isLoggedIn()" style="margin-top:12px; color:#6b7280;">
        Connecté en tant que <strong>{{ username() }}</strong> — rôle <strong>{{ role() }}</strong>
      </div>

      <div style="display:flex; gap:12px; justify-content:center; margin-top:20px; flex-wrap:wrap;">
        <a routerLink="/stock"
           style="padding:8px 14px; border:1px solid #e5e7eb; border-radius:10px; text-decoration:none;">
          ⬅️ Retour au tableau de bord
        </a>

        <a *ngIf="!isLoggedIn()" routerLink="/login"
           style="padding:8px 14px; border:1px solid #e5e7eb; border-radius:10px; text-decoration:none;">
          Se connecter
        </a>

        <button *ngIf="isLoggedIn()" (click)="logout()"
                style="padding:8px 14px; border:1px solid #ef4444; color:#ef4444; border-radius:10px; background:white;">
          Se déconnecter
        </button>
      </div>
    </div>
  </section>
  `
})
export class ForbiddenPage {
  private auth = inject(AuthService);
  private router = inject(Router);

  isLoggedIn = computed(() => this.auth.isLoggedIn());
  role = computed(() => this.auth.role() ?? '—');
  username = computed(() => this.auth.user()?.email ?? 'Invité');

  logout() {
    this.auth.logout();
    this.router.navigateByUrl('/login');
  }
}
