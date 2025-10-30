import { Component } from '@angular/core';

@Component({
  selector: 'app-admin-page',
  standalone: true,
  template: `
    <section style="padding:1rem">
      <h2>Espace Admin</h2>
      <p>Réservé aux administrateurs.</p>
    </section>
  `
})
export class AdminPage {}
