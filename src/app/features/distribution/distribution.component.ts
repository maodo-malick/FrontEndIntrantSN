import { Component, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { HttpClient } from '@angular/common/http';
import { AuthService } from '../../core/auth/auth.service';
import { DecimalPipe } from '@angular/common';

interface Agriculteur {
  id: number;
  nom: string;
  prenom: string;
  telephone: string;
  region: string;
  departement: string;
  commune: string;
  surfaceExploite: number;
  culturePrincipale: string;
}

interface QuotaActif {
  typeIntrantId: number;
  typeIntrantLibelle: string;
  quantiteAllouee: number;
  uniteMesure: string;
  montant:number;
}

@Component({
  selector: 'app-distribution',
  standalone: true,
  imports: [FormsModule, DecimalPipe],
  templateUrl: './distribution.component.html',
})
export class DistributionComponent {
  etapeActuelle = signal(1);

  cniSaisi = '';
  agriculteurSelectionne = signal<Agriculteur | null>(null);
  quotasActifs = signal<QuotaActif[]>([]);
  quotaSelectionne = signal<QuotaActif | null>(null);

  reference: string | null = null;
  distributionConfirmee = signal<any>(null);
  erreur = signal<string | null>(null);

  digits = signal<string[]>(['', '', '', '', '', '']);
  tempsRestant = signal(600);
  private timerId: any;

  get codeSaisi(): string {
    return this.digits().join('');
  }

  constructor(
    private http: HttpClient,
    private authService: AuthService,
  ) {}

  rechercherParCni(): void {
    this.erreur.set(null);
    this.agriculteurSelectionne.set(null);
    this.quotasActifs.set([]);
    this.quotaSelectionne.set(null);

    if (!this.cniSaisi.trim()) return;

    this.http
      .get<Agriculteur>(
        `https://intrantsn-backend.onrender.com/api/agriculteurs/recherche?numeroNational=${this.cniSaisi}`,
      )
      .subscribe({
        next: (agriculteur) => {
          this.agriculteurSelectionne.set(agriculteur);
          this.chargerQuotasActifs(agriculteur.id);
        },
        error: (err) => {
          this.erreur.set(err.error?.message ?? 'Agriculteur introuvable.');
        },
      });
  }

  chargerQuotasActifs(agriculteurId: number): void {
    this.http
      .get<QuotaActif[]>(`https://intrantsn-backend.onrender.com/api/quotas/agriculteur/${agriculteurId}`)
      .subscribe({
        next: (quotas) => this.quotasActifs.set(quotas),
        error: () => this.quotasActifs.set([]),
      });
  }

  selectionnerQuota(quota: QuotaActif): void {
    this.quotaSelectionne.set(quota);
  }

  initierDistribution(): void {
    const agriculteur = this.agriculteurSelectionne();
    const quota = this.quotaSelectionne();
    if (!agriculteur || !quota) return;

    const utilisateur = this.authService.getCurrentUserValue();
    if (!utilisateur) return;

    const payload = {
      agriculteur: { id: agriculteur.id },
      typeIntrant: { id: quota.typeIntrantId },
      quantiteDistribuee: quota.quantiteAllouee,
      uniteMesure: quota.uniteMesure,
      montant: quota.montant,
      utilisateur: { id: utilisateur.id },
    };

    this.http
      .post('https://intrantsn-backend.onrender.com/api/distributions/initier', payload, { responseType: 'text' })
      .subscribe({
        next: (reference) => {
          this.reference = reference;
          this.etapeActuelle.set(2);
          this.erreur.set(null);
          this.demarrerCompteARebours();
        },
        error: (err) => {
          let message = "Erreur lors de l'initiation.";
          try {
            const parsed = typeof err.error === 'string' ? JSON.parse(err.error) : err.error;
            message = parsed?.message ?? message;
          } catch {}
          this.erreur.set(message);
        },
      });
  }

  confirmerDistribution(): void {
    if (!this.reference) return;

    this.http
      .post(
        `https://intrantsn-backend.onrender.com/api/distributions/confirmer?reference=${this.reference}&code=${this.codeSaisi}`,
        {},
      )
      .subscribe({
        next: (distribution: any) => {
          this.distributionConfirmee.set(distribution);
          this.etapeActuelle.set(3);
          this.erreur.set(null);
        },
        error: (err) => {
          this.erreur.set(err.error?.message ?? 'Code incorrect ou expiré.');
        },
      });
  }

  tempsFormate(): string {
    const min = Math.floor(this.tempsRestant() / 60);
    const sec = this.tempsRestant() % 60;
    return `${min}:${sec.toString().padStart(2, '0')}`;
  }

  telephoneMasque(): string {
    const tel = this.agriculteurSelectionne()?.telephone ?? '';
    if (tel.length < 6) return tel;
    return tel.slice(0, 8) + ' *** ' + tel.slice(-2);
  }

  demarrerCompteARebours(): void {
    this.tempsRestant.set(600);
    clearInterval(this.timerId);
    this.timerId = setInterval(() => {
      if (this.tempsRestant() > 0) {
        this.tempsRestant.update((t) => t - 1);
      } else {
        clearInterval(this.timerId);
        this.erreur.set('Le code a expiré. Veuillez en demander un nouveau.');
      }
    }, 1000);
  }

  onDigitInput(event: Event, index: number): void {
    const input = event.target as HTMLInputElement;
    const valeur = input.value.replace(/\D/g, '');
    this.digits.update((d) => {
      const copie = [...d];
      copie[index] = valeur.slice(-1);
      return copie;
    });

    if (valeur && index < 5) {
      const suivant = input.parentElement?.children[index + 1] as HTMLInputElement;
      suivant?.focus();
    }
  }

  onBackspace(event: Event, index: number): void {
    if (!this.digits()[index] && index > 0) {
      const input = event.target as HTMLInputElement;
      const precedent = input.parentElement?.children[index - 1] as HTMLInputElement;
      precedent?.focus();
    }
  }

  renvoyerCode(): void {
    this.digits.set(['', '', '', '', '', '']);
    this.erreur.set(null);
    this.initierDistribution();
  }

  reinitialiser(): void {
    this.etapeActuelle.set(1);
    this.cniSaisi = '';
    this.agriculteurSelectionne.set(null);
    this.quotasActifs.set([]);
    this.quotaSelectionne.set(null);
    this.reference = null;
    this.distributionConfirmee.set(null);
    this.erreur.set(null);
  }
}
