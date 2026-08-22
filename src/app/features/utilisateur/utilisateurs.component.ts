import { Component, OnInit, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { HttpClient } from '@angular/common/http';

interface Utilisateur {
  id: number;
  nom: string;
  prenom: string;
  email: string;
  telephone: string;
  role: string;
  statut: string;
  matricule: string;
  region: string;
}

@Component({
  selector: 'app-utilisateurs',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './utilisateurs.component.html',
})
export class UtilisateursComponent implements OnInit {
  private http = inject(HttpClient);

  utilisateurs = signal<Utilisateur[]>([]);
  erreur = signal<string | null>(null);
  modalOuvert = signal(false);
  roles = [
    { valeur: 'DRDR', label: 'DRDR' },
    { valeur: 'GESTIONNAIRE', label: 'Gestionnaire' },
    { valeur: 'DISTRIBUTEUR', label: 'Distributeur' },
  ];

  nouveau = { nom: '', prenom: '', email: '', telephone: '', motDePasse: '', role: '', region: '' };

  ngOnInit(): void {
    this.charger();
  }

  charger(): void {
    this.http
      .get<any>(
        `https://intrantsn-backend.onrender.com/api/utilisateurs?page=${this.currentPage}&size=${this.pageSize}`,
      )
      .subscribe({
        next: (res) => {
          this.utilisateurs.set(res.content ?? res);
          this.totalElements.set(res.totalElements ?? 0);
        },
        error: () => this.erreur.set('Impossible de charger les utilisateurs.'),
      });
  }

  ouvrirModal(): void {
    this.modalOuvert.set(true);
  }

  fermerModal(): void {
    this.modalOuvert.set(false);
    this.nouveau = {
      nom: '',
      prenom: '',
      email: '',
      telephone: '',
      motDePasse: '',
      role: '',
      region: '',
    };
  }

  creer(): void {
    this.http.post('https://intrantsn-backend.onrender.com/api/utilisateurs', this.nouveau).subscribe({
      next: () => {
        this.fermerModal();
        this.charger();
      },
      error: (err) => {
        let message = 'Erreur lors de la création.';
        try {
          const parsed = typeof err.error === 'string' ? JSON.parse(err.error) : err.error;
          message = parsed?.message ?? message;
        } catch {}
        this.erreur.set(message);
      },
    });
  }
  toggleStatut(u: Utilisateur): void {
    const nouveauStatut = u.statut === 'ACTIF' ? 'SUSPENDU' : 'ACTIF';
    this.http
      .patch(`https://intrantsn-backend.onrender.com/api/utilisateurs/${u.id}/statut?statut=${nouveauStatut}`, {})
      .subscribe({
        next: () => this.charger(),
        error: () => this.erreur.set('Erreur lors du changement de statut.'),
      });
  }
  modalEditionOuvert = signal(false);
  utilisateurEnEdition: Utilisateur | null = null;

  ouvrirEdition(u: Utilisateur): void {
    this.utilisateurEnEdition = { ...u };
    this.modalEditionOuvert.set(true);
  }

  fermerEdition(): void {
    this.modalEditionOuvert.set(false);
    this.utilisateurEnEdition = null;
  }

  modifier(): void {
    if (!this.utilisateurEnEdition) return;
    const id = this.utilisateurEnEdition.id;

    this.http
      .put(`https://intrantsn-backend.onrender.com/api/utilisateurs/${id}`, this.utilisateurEnEdition)
      .subscribe({
        next: () => {
          this.fermerEdition();
          this.charger();
        },
        error: (err) => {
          let message = 'Erreur lors de la modification.';
          try {
            const parsed = typeof err.error === 'string' ? JSON.parse(err.error) : err.error;
            message = parsed?.message ?? message;
          } catch {}
          this.erreur.set(message);
        },
      });
  }
  // utilisateurs.component.ts
  currentPage = 0;
  pageSize = 15;
  totalElements = signal(0);

  pagePrecedente(): void {
    if (this.currentPage > 0) {
      this.currentPage--;
      this.charger();
    }
  }

  pageSuivante(): void {
    if ((this.currentPage + 1) * this.pageSize < this.totalElements()) {
      this.currentPage++;
      this.charger();
    }
  }
  totalPages(): number {
    return Math.ceil(this.totalElements() / this.pageSize);
  }
}
