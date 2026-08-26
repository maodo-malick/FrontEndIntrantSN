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
  succes = signal<string | null>(null);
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
    const gestId = this.gestionnaireSelectionne();

    if (!id || !gestId) return;

    this.http
      .put(`https://intrantsn-backend.onrender.com/api/hangars/${id}/gestionnaire/${gestId}`, {})
      .subscribe({
        next: () => {
          this.charger(id.toString());
          this.afficherSucces('Gestionnaire affecté avec succès !'); // ✅ Ajouté ici !
        },
        error: (err) => this.erreur.set(err.error?.message ?? 'Erreur.'),
      });
  }

  assignerDistributeur(): void {
    const id = this.hangar()?.id;
    const distId = this.distributeurSelectionne();

    if (!id || !distId) return;

    this.http
      .put(`https://intrantsn-backend.onrender.com/api/hangars/${id}/distributeur/${distId}`, {})
      .subscribe({
        next: () => {
          this.charger(id.toString());
          this.afficherSucces('Distributeur affecté avec succès !'); // ✅ Ajouté ici !
        },
        error: (err) => this.erreur.set(err.error?.message ?? 'Erreur.'),
      });
  }

  afficherSucces(message: string) {
    this.succes.set(message);
    this.erreur.set(null);
    setTimeout(() => {
      this.succes.set(null);
    }, 3000);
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
