// transfert-initier.component.ts
import { Component, OnInit, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { HttpClient } from '@angular/common/http';
import { Router } from '@angular/router';
import { AuthService } from '../../core/auth/auth.service';

interface Hangar {
  id: number;
  nomHangar: string;
  commune: string;
  capaciteStockage: number;
  quantiteStockee: number;
}

interface TypeIntrant {
  id: number;
  libelle: string;
}

@Component({
  selector: 'app-transfert-initier',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './transfert-initier.component.html',
})
export class TransfertInitierComponent implements OnInit {
  private http = inject(HttpClient);
  private router = inject(Router);
  private authService = inject(AuthService);

  hangars = signal<Hangar[]>([]);
  typesIntrants = signal<TypeIntrant[]>([]);
  erreur = signal<string | null>(null);

  hangarSelectionne = signal<Hangar | null>(null);
  formulaireOuvert = signal(false);
  etape = signal(1);

  hangarDestinationId: number | null = null;
  typeIntrantId: number | null = null;
  quantite: number | null = null;

  ngOnInit(): void {
    const region = this.authService.getCurrentUserValue()?.region;
    this.http.get<any>(`https://intrantsn-backend.onrender.com/api/hangars/region/${region}?size=100`).subscribe({
      next: (res) => this.hangars.set(res.content ?? res),
    });
    this.http.get<any>('https://intrantsn-backend.onrender.com/api/type-intrants').subscribe({
      next: (res) => this.typesIntrants.set(res.content ?? res),
    });
  }

  pourcentage(h: Hangar): number {
    return h.capaciteStockage ? Math.round((h.quantiteStockee / h.capaciteStockage) * 100) : 0;
  }

  hangarsCritiques(): Hangar[] {
    return this.hangars().filter((h) => this.pourcentage(h) < 30);
  }

  hangarsSains(): Hangar[] {
    return this.hangars().filter((h) => this.pourcentage(h) >= 30);
  }

  selectionner(h: Hangar): void {
    this.hangarSelectionne.set(h);
    this.formulaireOuvert.set(false);
    this.etape.set(1);
  }

  ouvrirFormulaire(): void {
    this.formulaireOuvert.set(true);
    this.etape.set(1);
  }

  etapeSuivante(): void {
    if (!this.hangarDestinationId || !this.typeIntrantId || !this.quantite) return;
    this.etape.set(2);
  }

  etapePrecedente(): void {
    this.etape.set(1);
  }

  nomHangar(id: number | null): string {
    return this.hangars().find((h) => h.id === id)?.nomHangar ?? '';
  }

  libelleType(id: number | null): string {
    return this.typesIntrants().find((t) => t.id === id)?.libelle ?? '';
  }

  confirmer(): void {
    const source = this.hangarSelectionne();
    if (!source || !this.hangarDestinationId || !this.typeIntrantId || !this.quantite) return;

    const url = `https://intrantsn-backend.onrender.com/api/transferts/initier?hangarSourceId=${source.id}&hangarDestinationId=${this.hangarDestinationId}&typeIntrantId=${this.typeIntrantId}&quantite=${this.quantite}`;

    this.http.post(url, {}).subscribe({
      next: () => this.router.navigate(['/admin/transferts']),
      error: (err) => {
        let message = "Erreur lors de l'initiation du transfert.";
        try {
          const parsed = typeof err.error === 'string' ? JSON.parse(err.error) : err.error;
          message = parsed?.message ?? message;
        } catch {}
        this.erreur.set(message);
      },
    });
  }
}
