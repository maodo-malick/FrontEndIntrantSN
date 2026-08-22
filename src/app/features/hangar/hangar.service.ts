import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';

// Structure de pagination Spring Boot Page<T>
export interface PageResponse<T> {
  content: T[];
  totalElements: number;
  totalPages: number;
  size: number;
  number: number;
}

export interface UtilisateurResponseDto {
  id: number;
  nom: string;
  prenom: string;
  email: string;
  telephone?: string;
  role: string;
  statut?: string;
  matricule?: string;
  region?: string;
  dateAjout?: string;
}

export interface HangarResponseDto {
  id: number;
  codeHangar: string;
  nomHangar: string;
  capaciteStockage: number;
  region: string;
  departement: string;
  commune: string;
  adresse: string;
  actif: boolean;
  quantiteStockee?: number;
  gestionnaire?: UtilisateurResponseDto;
  distributeur?: UtilisateurResponseDto;
}

@Injectable({
  providedIn: 'root',
})
export class HangarService {
  private apiUrl = 'https://intrantsn-backend.onrender.com/api/hangars';

  constructor(private http: HttpClient) {}

  // POST /api/hangars
  creerHangar(hangarData: Partial<HangarResponseDto>): Observable<HangarResponseDto> {
    return this.http.post<HangarResponseDto>(this.apiUrl, hangarData);
  }

  // GET /api/hangars
  listerHangars(page: number = 0, size: number = 10): Observable<PageResponse<HangarResponseDto>> {
    const params = new HttpParams().set('page', page).set('size', size);
    return this.http.get<PageResponse<HangarResponseDto>>(this.apiUrl, { params });
  }

  // GET /api/hangars/region/{region}
  listerParRegion(
    region: String,
    page: number = 0,
    size: number = 10,
  ): Observable<PageResponse<HangarResponseDto>> {
    const params = new HttpParams().set('page', page).set('size', size);
    return this.http.get<PageResponse<HangarResponseDto>>(`${this.apiUrl}/region/${region}`, {
      params,
    });
  }

  // GET /api/hangars/{id}
  getHangarById(id: number): Observable<HangarResponseDto> {
    return this.http.get<HangarResponseDto>(`${this.apiUrl}/${id}`);
  }

  // PATCH /api/hangars/{id}/desactiver
  desactiverHangar(id: number): Observable<HangarResponseDto> {
    return this.http.patch<HangarResponseDto>(`${this.apiUrl}/${id}/desactiver`, {});
  }

  // PUT /api/hangars/{hangarId}/gestionnaire/{utilisateurId}
  assignerGestionnaire(hangarId: number, utilisateurId: number): Observable<HangarResponseDto> {
    return this.http.put<HangarResponseDto>(
      `${this.apiUrl}/${hangarId}/gestionnaire/${utilisateurId}`,
      {},
    );
  }

  // PUT /api/hangars/{id}/distributeur/{utilisateurId}
  assignerDistributeur(hangarId: number, utilisateurId: number): Observable<HangarResponseDto> {
    return this.http.put<HangarResponseDto>(
      `${this.apiUrl}/${hangarId}/distributeur/${utilisateurId}`,
      {},
    );
  }

  getHangars(page: number, size: number, region?: string): Observable<any> {
    let params = new HttpParams().set('page', page.toString()).set('size', size.toString());
    if (region) {
      params = params.set('region', region);
    }
    return this.http.get<any>(this.apiUrl, { params });
  }
}
