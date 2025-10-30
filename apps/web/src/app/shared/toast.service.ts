import { Injectable, signal } from '@angular/core';

export type ToastType = 'success' | 'error' | 'info' | 'warning';
export interface Toast {
  id: number;
  type: ToastType;
  title?: string;
  message: string;
  timeout?: number; // ms
}

@Injectable({ providedIn: 'root' })
export class ToastService {
  private _toasts = signal<Toast[]>([]);
  toasts = this._toasts.asReadonly();
  private seq = 0;

  show(message: string, type: ToastType = 'info', opts?: Partial<Omit<Toast,'id'|'type'|'message'>>) {
    const t: Toast = {
      id: ++this.seq,
      type,
      message,
      title: opts?.title,
      timeout: opts?.timeout ?? 3500,
    };
    this._toasts.update(list => [...list, t]);
    if (t.timeout && t.timeout > 0) {
      setTimeout(() => this.dismiss(t.id), t.timeout);
    }
  }

  success(msg: string, title?: string) { this.show(msg, 'success', { title }); }
  error(msg: string, title?: string)   { this.show(msg, 'error',   { title, timeout: 6000 }); }
  info(msg: string, title?: string)    { this.show(msg, 'info',    { title }); }
  warn(msg: string, title?: string)    { this.show(msg, 'warning', { title }); }

  dismiss(id: number) {
    this._toasts.update(list => list.filter(t => t.id !== id));
  }

  clear() { this._toasts.set([]); }
}
