import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ToastService } from './toast.service';

@Component({
  selector: 'app-toast-container',
  standalone: true,
  imports: [CommonModule],
  template: `
  <div class="toast-wrap">
    <div *ngFor="let t of toastSrv.toasts()"
         class="toast"
         [class.success]="t.type==='success'"
         [class.error]="t.type==='error'"
         [class.info]="t.type==='info'"
         [class.warning]="t.type==='warning'">
      <div class="title" *ngIf="t.title">{{ t.title }}</div>
      <div class="message">{{ t.message }}</div>
      <button class="close" (click)="toastSrv.dismiss(t.id)">×</button>
    </div>
  </div>
  `,
  styles: [`
    .toast-wrap{
      position: fixed; right: 16px; top: 16px; z-index: 9999;
      display:flex; flex-direction:column; gap:10px; pointer-events:none;
    }
    .toast{
      pointer-events:auto;
      min-width: 280px; max-width: 420px;
      background:#111827; color:white; border-radius:12px; padding:12px 14px 12px 14px;
      box-shadow: 0 10px 25px rgba(0,0,0,.18);
      border:1px solid rgba(255,255,255,.08);
      position:relative; overflow:hidden;
    }
    .toast.success{ background:#065f46; }
    .toast.error{ background:#7f1d1d; }
    .toast.info{ background:#1f2937; }
    .toast.warning{ background:#92400e; }
    .title{ font-weight:600; margin-bottom:4px; }
    .message{ font-size:14px; line-height:1.35; opacity:.95; }
    .close{
      position:absolute; top:6px; right:8px; border:none; background:transparent;
      color:#fff; font-size:18px; cursor:pointer; opacity:.8;
    }
    .close:hover{ opacity:1; }
  `]
})
export class ToastContainerComponent {
  toastSrv = inject(ToastService);
}
