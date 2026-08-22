// features/dashboard/dashboard.component.ts
import { Component, OnInit, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { HttpClient } from '@angular/common/http';

interface Activite {
  type: string;
  description: string;
  date: string;
}

interface StockRupture {
  typeIntrantLibelle: string;
  quantiteDisponible: number;
  seuilAlerte: number;
}

interface DashboardData {
  nombreAgriculteurs: number;
  distributionParCategorie: Record<string, number>;
  activitesRecentes: Activite[];
  ruptures: StockRupture[];
}

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './dashboard.component.html',
})
export class DashboardComponent implements OnInit {
  private http = inject(HttpClient);

  data = signal<DashboardData | null>(null);
  erreur = signal<string | null>(null);

  ngOnInit(): void {
    this.http.get<DashboardData>('https://intrantsn-backend.onrender.com/api/hangars/mon-hangar').subscribe({
      next: (d) => this.data.set(d),
      error: () => this.erreur.set('Impossible de charger le dashboard.'),
    });
  }

  categories(): string[] {
    return Object.keys(this.data()?.distributionParCategorie ?? {});
  }
}
