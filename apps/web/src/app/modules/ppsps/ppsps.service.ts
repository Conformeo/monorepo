import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

export interface PPSPS {
  id: number;
  chantier: string;
  responsable: string;
  date: string;
  etat: 'brouillon' | 'validé';
}

export interface PPSPSCreate {
  chantier: string;
  responsable: string;
}

@Injectable({ providedIn: 'root' })
export class PpspsService {
  constructor(private http: HttpClient) {}

  getAll(): Observable<PPSPS[]> {
    return this.http.get<PPSPS[]>('/api/ppsps');
  }

  getById(id: number): Observable<PPSPS> {
    return this.http.get<PPSPS>(`/api/ppsps/${id}`);
  }

  create(payload: PPSPSCreate): Observable<PPSPS> {
    return this.http.post<PPSPS>('/api/ppsps', payload);
  }

  downloadPdf(id: number) {
    return this.http.get(`/api/ppsps/${id}/pdf`, { responseType: 'blob' });
  }

  downloadCsv() {
    return this.http.get('/api/ppsps.csv', { responseType: 'blob' });
  }


}
