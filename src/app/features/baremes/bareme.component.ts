import { Component, OnInit, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { HttpClient } from '@angular/common/http';

interface Bareme {
  id: number;
  culturePrincipale: string;
  typeIntrantLibelle: string;
  campagneLibelle: string;
  quantiteParHectare: number;
  prixUnitaire: number;
}

interface Campagne {
  id: number;
  libelle: string;
}
interface TypeIntrant {
  id: number;
  libelle: string;
}

@Component({
  selector: 'app-baremes',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './bareme.component.html',
})
export class BaremesComponent implements OnInit {
  private http = inject(HttpClient);

  baremes = signal<Bareme[]>([]);
  campagnes = signal<Campagne[]>([]);
  typesIntrants = signal<TypeIntrant[]>([]);
  erreur = signal<string | null>(null);
  modalOuvert = signal(false);

  nouveau = {
    culturePrincipale: '',
    typeIntrantId: null as number | null,
    campagneId: null as number | null,
    quantiteParHectare: null as number | null,
    prixUnitaire: null as number | null,
  };

  ngOnInit(): void {
    this.charger();
    this.http
      .get<any>('https://intrantsn-backend.onrender.com/api/campagnes')
      .subscribe((res) => this.campagnes.set(res.content ?? res));
    this.http
      .get<any>('https://intrantsn-backend.onrender.com/api/type-intrants')
      .subscribe((res) => this.typesIntrants.set(res.content ?? res));
  }

  charger(): void {
    this.http.get<any>('https://intrantsn-backend.onrender.com/api/baremes').subscribe({
      next: (res) => this.baremes.set(res.content ?? res),
      error: () => this.erreur.set('Impossible de charger les barèmes.'),
    });
  }

  ouvrirModal(): void {
    this.modalOuvert.set(true);
  }

  fermerModal(): void {
    this.modalOuvert.set(false);
    this.nouveau = {
      culturePrincipale: '',
      typeIntrantId: null,
      campagneId: null,
      quantiteParHectare: null,
      prixUnitaire: null,
    };
  }

  creer(): void {
    const payload = {
      culturePrincipale: this.nouveau.culturePrincipale,
      typeIntrant: { id: this.nouveau.typeIntrantId },
      campagne: { id: this.nouveau.campagneId },
      quantiteParHectare: this.nouveau.quantiteParHectare,
      prixUnitaire: this.nouveau.prixUnitaire,
    };

    this.http.post('https://intrantsn-backend.onrender.com/api/baremes', payload).subscribe({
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
  enEdition: any = null;

  ouvrirEdition(b: Bareme): void {
    this.enEdition = { ...b };
    this.modalEditionOuvert.set(true);
  }

  fermerEdition(): void {
    this.modalEditionOuvert.set(false);
    this.enEdition = null;
  }

  modifier(): void {
    if (!this.enEdition) return;
    const payload = {
      culturePrincipale: this.enEdition.culturePrincipale,
      quantiteParHectare: this.enEdition.quantiteParHectare,
      prixUnitaire: this.enEdition.prixUnitaire,
    };
    this.http.put(`https://intrantsn-backend.onrender.com/api/baremes/${this.enEdition.id}`, payload).subscribe({
      next: () => {
        this.fermerEdition();
        this.charger();
      },
      error: () => this.erreur.set('Erreur lors de la modification.'),
    });
  }

  supprimer(id: number): void {
    if (!confirm('Supprimer ce barème ?')) return;
    this.http.delete(`https://intrantsn-backend.onrender.com/api/baremes/${id}`).subscribe({
      next: () => this.charger(),
      error: () => this.erreur.set('Erreur lors de la suppression.'),
    });
  }
}
