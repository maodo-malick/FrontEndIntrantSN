import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { TransfertStockResponseDto } from './model/transfert.model';

@Injectable({
  providedIn: 'root',
})
export class TransfertService {
  private http = inject(HttpClient);
  private apiUrl = 'https://intrantsn-backend.onrender.com/api/transferts';

  getTransfertsInitierParDrdr(): Observable<TransfertStockResponseDto[]> {
    return this.http.get<TransfertStockResponseDto[]>(this.apiUrl);
  }
}
