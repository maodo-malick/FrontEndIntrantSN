import { Component, OnInit, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { HttpClient } from '@angular/common/http';
import { CampagneStatutEnum } from '../utilisateur/utilisateur.model';

interface Campagne {
  id: number;
  libelle: string;
  dateDebut: string;
  quotasGeneres: boolean;
  statut?: CampagneStatutEnum;
}
interface Besoin {
  typeIntrantId: number;
  libelleTypeIntrant: string;
  quantiteTotale: number;
}

@Component({
  selector: 'app-campagnes',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './campagnes.component.html',
})
export class CampagnesComponent implements OnInit {
  private http = inject(HttpClient);

  campagnes = signal<Campagne[]>([]);
  erreur = signal<string | null>(null);
  modalOuvert = signal(false);

  nouveau = { libelle: '', dateDebut: '' };

  readonly statutConfig: Record<string, { css: string; label: string }> = {
    [CampagneStatutEnum.ACTIVE]: {
      css: 'bg-emerald-50 text-emerald-700 border-emerald-200',
      label: 'Active',
    },
    [CampagneStatutEnum.CLOTUREE]: {
      css: 'bg-rose-50 text-rose-700 border-rose-200',
      label: 'Clôturée',
    }
  };

  ngOnInit(): void {
    this.charger();
  }

  charger(): void {
    this.http.get<any>('https://intrantsn-backend.onrender.com/api/campagnes').subscribe({
      next: (res) => this.campagnes.set(res.content ?? res),
      error: () => this.erreur.set('Impossible de charger les campagnes.'),
    });
  }

  ouvrirModal(): void {
    this.modalOuvert.set(true);
  }

  fermerModal(): void {
    this.modalOuvert.set(false);
    this.nouveau = { libelle: '', dateDebut: '' };
  }
  genererQuotas(campagne: Campagne): void {
    this.http
      .post(`https://intrantsn-backend.onrender.com/api/quotas/generer/${campagne.id}`, {}, { responseType: 'text' })
      .subscribe({
        next: () => this.chargerBesoins(campagne.id),
        error: (err) => {
          let message = 'Erreur lors de la génération.';
          try {
            const parsed = typeof err.error === 'string' ? JSON.parse(err.error) : err.error;
            message = parsed?.message ?? message;
          } catch {}
          this.erreur.set(message);
        },
      });
  }
  besoinsParCampagne = signal<Record<number, Besoin[]>>({});

  chargerBesoins(campagneId: number): void {
    this.http.get<Besoin[]>(`https://intrantsn-backend.onrender.com/api/quotas/besoins/${campagneId}`).subscribe({
      next: (besoins) => {
        this.besoinsParCampagne.update((map) => ({ ...map, [campagneId]: besoins }));
        this.charger();
      },
    });
  }

  lancer(): void {
    this.http.post('https://intrantsn-backend.onrender.com/api/campagnes', this.nouveau).subscribe({
      next: () => {
        this.fermerModal();
        this.charger();
      },
      error: (err) => {
        let message = 'Erreur lors du lancement de la campagne.';
        try {
          const parsed = typeof err.error === 'string' ? JSON.parse(err.error) : err.error;
          message = parsed?.message ?? message;
        } catch {}
        this.erreur.set(message);
      },
    });
  }
}
