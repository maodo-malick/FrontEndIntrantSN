// features/hangars/hangar-detail.component.ts
import { Component, OnInit, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { HttpClient } from '@angular/common/http';

interface Utilisateur {
  id: number;
  nom: string;
  prenom: string;
  role: string;
}

@Component({
  selector: 'app-hangar-detail',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './hangar-details.component.html',
})
export class HangarDetailComponent implements OnInit {
  private route = inject(ActivatedRoute);
  private router = inject(Router);
  private http = inject(HttpClient);

  hangar = signal<any>(null);
  gestionnaires = signal<Utilisateur[]>([]);
  distributeurs = signal<Utilisateur[]>([]);
  gestionnaireId: number | null = null;
  distributeurId: number | null = null;
  erreur = signal<string | null>(null);
  distributeurSelectionne = signal<number | null>(null);
  gestionnaireSelectionne = signal<number | null>(null);
  ngOnInit(): void {
    const id = this.route.snapshot.paramMap.get('id');
    if (!id) return;
    this.charger(id);
  }

  charger(id: string): void {
    this.http.get<any>(`https://intrantsn-backend.onrender.com/api/hangars/${id}`).subscribe({
      next: (h) => {
        this.hangar.set(h);
        this.gestionnaireSelectionne.set(h.gestionnaire?.id ?? null);
        this.distributeurSelectionne.set(h.distributeur?.id ?? null);
        this.chargerCandidats(h.region);
      },
      error: () => this.erreur.set('Hangar introuvable.'),
    });
  }

  assignerGestionnaire(): void {
    const id = this.hangar()?.id;
    if (!id || !this.gestionnaireId) return;

    this.http
      .put(`https://intrantsn-backend.onrender.com/api/hangars/${id}/gestionnaire/${this.gestionnaireId}`, {})
      .subscribe({
        next: () => this.charger(id.toString()),
        error: (err) => this.erreur.set(err.error?.message ?? 'Erreur.'),
      });
  }

  assignerDistributeur(): void {
    const id = this.hangar()?.id;
    if (!id || !this.distributeurId) return;

    this.http
      .put(`https://intrantsn-backend.onrender.com/api/hangars/${id}/distributeur/${this.distributeurId}`, {})
      .subscribe({
        next: () => this.charger(id.toString()),
        error: (err) => this.erreur.set(err.error?.message ?? 'Erreur.'),
      });
  }
  chargerCandidats(region: string): void {
    this.http
      .get<Utilisateur[]>(
        `https://intrantsn-backend.onrender.com/api/utilisateurs/disponibles?role=GESTIONNAIRE&region=${region}`,
      )
      .subscribe({
        next: (u) => this.gestionnaires.set(u),
      });
    this.http
      .get<Utilisateur[]>(
        `https://intrantsn-backend.onrender.com/api/utilisateurs/disponibles?role=DISTRIBUTEUR&region=${region}`,
      )
      .subscribe({
        next: (u) => this.distributeurs.set(u),
      });
  }
}
