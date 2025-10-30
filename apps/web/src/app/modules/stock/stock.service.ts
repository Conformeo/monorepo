import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';

export type StockItem = {
  id?: number;
  chantier: string;
  nom: string;
  categorie: string;
  quantite: number;
  mouvement: 'entrée' | 'sortie';
  created_at?: string; // remplace "date" dans tes comps
};

export type InventaireRow = {
  chantier: string;
  nom: string;
  categorie: string;
  stock_net: number;
};

export type ImportResult = {
  created: number;
  errors: Array<{ line: number; error: string; row: any }>;
};

@Injectable({ providedIn: 'root' })
export class StockService {
  private http = inject(HttpClient);
  private base = '/api/stock';

  /** === Méthodes attendues par tes composants === */

  // = getAll()
  getAll(): Observable<StockItem[]> {
    return this.http.get<StockItem[]>(`${this.base}`, { responseType: 'json' });
  }

  // = getInventaire()
  getInventaire(chantier?: string): Observable<InventaireRow[]> {
    const options: { params?: HttpParams; responseType: 'json' } = { responseType: 'json' };
    if (chantier) options.params = new HttpParams({ fromObject: { chantier } });
    // IMPORTANT : responseType: 'json' pour ne pas retomber sur ArrayBuffer
    return this.http.get<InventaireRow[]>(`${this.base}/inventaire`, options);
  }

  // = downloadInventaireCsv()
  downloadInventaireCsv(): Observable<Blob> {
    // ← on demande un Blob directement
    return this.http.get(`${this.base}/inventaire.csv`, { responseType: 'blob' });
  }

  // = uploadCsv()
  uploadCsv(file: File): Observable<ImportResult> {
    const form = new FormData();
    form.append('file', file);
    return this.http.post<ImportResult>(`${this.base}/import`, form, { responseType: 'json' });
  }

  /** === Méthodes utiles complémentaires === */

  create(item: Partial<StockItem>): Observable<StockItem> {
    return this.http.post<StockItem>(`${this.base}`, item, { responseType: 'json' });
  }

  get(id: number): Observable<StockItem> {
    return this.http.get<StockItem>(`${this.base}/${id}`, { responseType: 'json' });
  }
}
