import { Component, OnInit, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { HttpClient } from '@angular/common/http';
import {AuthService} from '../../core/auth/auth.service';

interface Transfert {
  id: number;
  hangarSourceNom: string;
  hangarDestinationNom: string;
  typeIntrantLibelle: string;
  quantiteTransferee: number;
  statut: string;
  dateTransfert: string;
}

@Component({
  selector: 'app-transferts-list',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './transfert-list.component.html',
})
export class TransfertsListComponent implements OnInit {
  private http = inject(HttpClient);
  private authService = inject(AuthService);
  transferts = signal<Transfert[]>([]);
  erreur = signal<string | null>(null);
  isDrdr = signal<boolean>(false);
  ngOnInit(): void {
    const currentUser = this.authService.getCurrentUserValue();
    const checkDrdr = currentUser?.role === 'DRDR' || currentUser?.role?.includes('DRDR');
    if (checkDrdr) {
      this.isDrdr.set(checkDrdr);
    }
    this.charger();
  }

  charger(): void {
    const currentUser = this.authService.getCurrentUserValue();
    const isDrdr = currentUser?.role === 'DRDR' || currentUser?.role?.includes('DRDR');
    const endpoint = isDrdr
      ? 'https://intrantsn-backend.onrender.com/api/transferts'
      : 'https://intrantsn-backend.onrender.com/api/transferts/mon-hangar';
    this.http.get<Transfert[]>(endpoint).subscribe({
      next: (t) => this.transferts.set(t),
      error: () => this.erreur.set('Impossible de charger les transferts.'),
    });
  }

  valider(id: number): void {
    this.http.patch(`https://intrantsn-backend.onrender.com/api/transferts/${id}/valider-source`, {}).subscribe({
      next: () => this.charger(),
      error: (err) => this.erreur.set(err.error?.message ?? 'Erreur.'),
    });
  }

  refuser(id: number): void {
    this.http.patch(`https://intrantsn-backend.onrender.com/api/transferts/${id}/rejeter`, {}).subscribe({
      next: () => this.charger(),
      error: (err) => this.erreur.set(err.error?.message ?? 'Erreur.'),
    });
  }

  confirmer(id: number): void {
    this.http
      .patch(`https://intrantsn-backend.onrender.com/api/transferts/${id}/confirmer-reception`, {})
      .subscribe({
        next: () => this.charger(),
        error: (err) => this.erreur.set(err.error?.message ?? 'Erreur.'),
      });
  }
}
