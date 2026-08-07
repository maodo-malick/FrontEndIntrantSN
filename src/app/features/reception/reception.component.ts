
import { Component, OnInit, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { HttpClient } from '@angular/common/http';
import { Router } from '@angular/router';
import { TypeIntrant } from '../typeIntrant/typeIntrant.model';

@Component({
  selector: 'app-reception',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './reception.component.html',
})
export class ReceptionComponent {
  private http = inject(HttpClient);
  private router = inject(Router);

  typeIntrantId: number | null = null;
  quantiteRecue: number | null = null;
  referenceLivraison = '';
  erreur = signal<string | null>(null);
  typesIntrants = signal<TypeIntrant[]>([]);

  ngOnInit(): void {
    this.http.get<any>('http://localhost:8080/api/type-intrants').subscribe({
      next: (reponse) => {
        // On extrait directement le tableau 'content' renvoyé par Spring Boot
        const types = reponse.content ? reponse.content : [];
        this.typesIntrants.set(types);
      },
      error: (err) => {
        console.error("Erreur lors de la récupération des types d'intrants", err);
        this.typesIntrants.set([]);
      },
    });
  }
  // À ajouter dans votre classe ReceptionComponent :
  dropdownOuvert = signal<boolean>(false);

  toggleDropdown(): void {
    this.dropdownOuvert.update((v) => !v);
  }

  choisirIntrant(type: TypeIntrant): void {
    // Le '?? null' garantit qu'on assigne 'null' si type.id est undefined
    this.typeIntrantId = type.id ?? null;
    this.dropdownOuvert.set(false);
  }

  // Pour afficher le nom de l'intrant sélectionné sur le bouton
  get intrantSelectionne(): TypeIntrant | undefined {
    return this.typesIntrants().find((t) => t.id === this.typeIntrantId);
  }
  /*
  ngOnInit(): void {
    this.http.get<TypeIntrant[]>('http://localhost:8080/api/type-intrants').subscribe({
      next: (types) => this.typesIntrants.set(types),
      error: () => this.typesIntrants.set([]),
    });
  }

   */

  enregistrer(): void {
    if (!this.typeIntrantId || !this.quantiteRecue) return;

    const payload = {
      typeIntrant: { id: this.typeIntrantId },
      quantiteRecue: this.quantiteRecue,
      referenceLivraison: this.referenceLivraison,
    };

    this.http.post('http://localhost:8080/api/receptions', payload).subscribe({
      next: () => {
        this.router.navigate(['/stocks'], {
          state: { message: 'Réception enregistrée avec succès.' },
        });
      },
      error: (err) => {
        let message = "Erreur lors de l'enregistrement.";
        try {
          const parsed = typeof err.error === 'string' ? JSON.parse(err.error) : err.error;
          message = parsed?.message ?? message;
        } catch {}
        this.erreur.set(message);
      },
    });
  }
}
