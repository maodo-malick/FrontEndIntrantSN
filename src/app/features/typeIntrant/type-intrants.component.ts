// features/type-intrants/type-intrants.component.ts
import { Component, OnInit, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { HttpClient } from '@angular/common/http';

interface TypeIntrant {
  id: number;
  libelle: string;
  description: string;
  categorie: string;
  uniteMesure: string;
  codeIntrant: string;
}

@Component({
  selector: 'app-type-intrants',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './type-intrants.component.html',
})
export class TypeIntrantsComponent implements OnInit {
  private http = inject(HttpClient);

  types = signal<TypeIntrant[]>([]);
  erreur = signal<string | null>(null);
  modalOuvert = signal(false);

  nouveau = { libelle: '', description: '', categorie: '', uniteMesure: '', codeIntrant: '' };

  ngOnInit(): void {
    this.charger();
  }

  charger(): void {
    this.http.get<TypeIntrant[]>('https://intrantsn-backend.onrender.com/api/type-intrants').subscribe({
      next: (res: any) => this.types.set(res.content ?? res),
      error: () => this.erreur.set("Impossible de charger les types d'intrants."),
    });
  }

  ouvrirModal(): void {
    this.modalOuvert.set(true);
  }

  fermerModal(): void {
    this.modalOuvert.set(false);
    this.nouveau = {
      libelle: '',
      description: '',
      categorie: '',
      uniteMesure: '',
      codeIntrant: '',
    };
  }

  creer(): void {
    this.http.post('https://intrantsn-backend.onrender.com/api/type-intrants', this.nouveau).subscribe({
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
  modalEditionOuvert = signal(false);
  enEdition: TypeIntrant | null = null;

  ouvrirEdition(t: TypeIntrant): void {
    this.enEdition = { ...t };
    this.modalEditionOuvert.set(true);
  }

  fermerEdition(): void {
    this.modalEditionOuvert.set(false);
    this.enEdition = null;
  }

  modifier(): void {
    if (!this.enEdition) return;
    this.http
      .put(`https://intrantsn-backend.onrender.com/api/type-intrants/${this.enEdition.id}`, this.enEdition)
      .subscribe({
        next: () => {
          this.fermerEdition();
          this.charger();
        },
        error: () => this.erreur.set('Erreur lors de la modification.'),
      });
  }

  supprimer(id: number): void {
    if (!confirm("Supprimer ce type d'intrant ?")) return;
    this.http.delete(`https://intrantsn-backend.onrender.com/api/type-intrants/${id}`).subscribe({
      next: () => this.charger(),
      error: () =>
        this.erreur.set(
          'Erreur lors de la suppression (peut-être utilisé par un barème existant).',
        ),
    });
  }
}
