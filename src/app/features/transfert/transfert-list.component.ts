// features/transferts/transferts-list.component.ts
import { Component, OnInit, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { HttpClient } from '@angular/common/http';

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

  transferts = signal<Transfert[]>([]);
  erreur = signal<string | null>(null);

  ngOnInit(): void {
    this.charger();
  }

  charger(): void {
    this.http.get<Transfert[]>('http://localhost:8080/api/transferts/mon-hangar').subscribe({
      next: (t) => this.transferts.set(t),
      error: () => this.erreur.set('Impossible de charger les transferts.'),
    });
  }

  valider(id: number): void {
    this.http.patch(`http://localhost:8080/api/transferts/${id}/valider-source`, {}).subscribe({
      next: () => this.charger(),
      error: (err) => this.erreur.set(err.error?.message ?? 'Erreur.'),
    });
  }

  refuser(id: number): void {
    this.http.patch(`http://localhost:8080/api/transferts/${id}/rejeter`, {}).subscribe({
      next: () => this.charger(),
      error: (err) => this.erreur.set(err.error?.message ?? 'Erreur.'),
    });
  }

  confirmer(id: number): void {
    this.http.patch(`http://localhost:8080/api/transferts/${id}/confirmer-reception`, {}).subscribe({
      next: () => this.charger(),
      error: (err) => this.erreur.set(err.error?.message ?? 'Erreur.'),
    });
  }
}
