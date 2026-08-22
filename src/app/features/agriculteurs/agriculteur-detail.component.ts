import { Component, OnInit, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { HttpClient } from '@angular/common/http';

interface Agriculteur {
  id: number;
  nom: string;
  prenom: string;
  telephone: string;
  numeroNational: string;
  region: string;
  departement: string;
  commune: string;
  surfaceExploite: number;
  culturePrincipale: string;
}

@Component({
  selector: 'app-agriculteur-detail',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './agriculteur-detail.component.html',
})
export class AgriculteurDetailComponent implements OnInit {
  private route = inject(ActivatedRoute);
  private router = inject(Router);
  private http = inject(HttpClient);

  agriculteur = signal<Agriculteur | null>(null);
  modeEdition = signal(false);
  formulaire: Partial<Agriculteur> = {};
  erreur = signal<string | null>(null);

  ngOnInit(): void {
    const id = this.route.snapshot.paramMap.get('id');
    this.charger(id);
  }

  charger(id: string | null): void {
    if (!id) return;
    this.http.get<Agriculteur>(`https://intrantsn-backend.onrender.com/api/agriculteurs/${id}`).subscribe({
      next: (a) => {
        this.agriculteur.set(a);
        this.formulaire = { ...a };
      },
      error: () => this.erreur.set('Agriculteur introuvable.'),
    });
  }

  qrCodeUrl(): string {
    const a = this.agriculteur();
    if (!a) return '';
    const data = encodeURIComponent(`SEN-${a.id}-${a.numeroNational}`);
    return `https://api.qrserver.com/v1/create-qr-code/?size=150x150&data=${data}`;
  }

  activerEdition(): void {
    this.modeEdition.set(true);
  }

  annulerEdition(): void {
    const a = this.agriculteur();
    if (a) this.formulaire = { ...a };
    this.modeEdition.set(false);
  }

  enregistrer(): void {
    const id = this.agriculteur()?.id;
    if (!id) return;

    this.http
      .put<Agriculteur>(`https://intrantsn-backend.onrender.com/api/agriculteurs/${id}`, this.formulaire)
      .subscribe({
        next: (a) => {
          this.agriculteur.set(a);
          this.modeEdition.set(false);
          this.erreur.set(null);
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

  retour(): void {
    this.router.navigate(['/agriculteurs']);
  }
}
