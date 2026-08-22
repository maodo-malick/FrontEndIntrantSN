
import { Component, OnInit, signal, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { HttpClient } from '@angular/common/http';
import { Router, RouterLink } from '@angular/router';

interface Agriculteur {
  id: number;
  nom: string;
  prenom: string;
  telephone: string;
  commune: string;
  culturePrincipale: string;
  surfaceExploite: number;
  dateEnrolement: string;
}

interface PageResponse {
  content: Agriculteur[];
  totalElements: number;
  totalPages: number;
  number: number;
}

@Component({
  selector: 'app-agriculteurs-list',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  templateUrl: './agriculteurs-list.component.html',
})
export class AgriculteurListComponent implements OnInit {
  private http = inject(HttpClient);
  protected readonly Math = Math;
  agriculteurs = signal<Agriculteur[]>([]);
  totalElements = signal(0);
  totalPages = signal(0);
  pageActuelle = signal(0);
  recherche = '';
  chargement = signal(false);
  toastMessage = signal<string | null>(null);

  constructor(private router: Router) {}

  ngOnInit(): void {
    const message = (history.state as any)?.message;
    if (message) {
      this.toastMessage.set(message);
      setTimeout(() => this.toastMessage.set(null), 4000);
    }
    this.chargerPage(0);
  }

  chargerPage(page: number): void {
    this.chargement.set(true);
    this.http
      .get<PageResponse>(`https://intrantsn-backend.onrender.com/api/agriculteurs?page=${page}&size=10`)
      .subscribe({
        next: (reponse) => {
          this.agriculteurs.set(reponse.content);
          this.totalElements.set(reponse.totalElements);
          this.totalPages.set(reponse.totalPages);
          this.pageActuelle.set(reponse.number);
          this.chargement.set(false);
        },
        error: () => this.chargement.set(false),
      });
  }

  get agriculteursFiltres(): Agriculteur[] {
    if (!this.recherche.trim()) return this.agriculteurs();
    const q = this.recherche.toLowerCase();
    return this.agriculteurs().filter(
      (a) =>
        a.nom.toLowerCase().includes(q) ||
        a.prenom.toLowerCase().includes(q) ||
        a.telephone.includes(q) ||
        a.culturePrincipale.toLowerCase().includes(q),
    );
  }

  pageSuivante(): void {
    if (this.pageActuelle() < this.totalPages() - 1) {
      this.chargerPage(this.pageActuelle() + 1);
    }
  }

  pagePrecedente(): void {
    if (this.pageActuelle() > 0) {
      this.chargerPage(this.pageActuelle() - 1);
    }
  }
  finPage(): string {
    return Math.min((this.pageActuelle() + 1) * 10, this.totalElements()).toString();
  }
  voirDetail(id: number): void {
    this.router.navigate(['/agriculteurs', id]);
  }
}
