// features/stocks/stocks.component.ts
import { Component, OnInit, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { HttpClient } from '@angular/common/http';
import {Hangar} from '../hangar/hangar.model';
import {TypeIntrant} from '../typeIntrant/typeIntrant.model';
import jsPDF from 'jspdf';
import { RouterLink } from '@angular/router';

export interface StockItem {
  id: number;
  typeIntrantLibelle: string;
  quantiteDisponible: number;
  seuilAlerte: number;
  hangar: Hangar;
  typeIntrant?: TypeIntrant;
}

export interface Activite {
  type?: string;
  description: string;
  date: string;
}
export interface StockRapportDto {
  typeIntrant?: string;
  typeIntrantLibelle: string;
  quantiteDisponible: number;
  seuilAlerte: number;
}

export interface RapportHangarDto {
  hangarId: number;
  nomHangar: string;
  gestionnaire: string;
  capaciteStockage: number;
  actif: boolean;
  stocks: StockRapportDto[];
  nombreDistributions: number;
  quantiteTotaleDistribuee: number;
  transfertsRecus: number;
  transfertsEnvoyes: number;
  nombreBeneficiaires: number;
}

export interface StockHangar {
  id: number;
  nomHangar: string;
  capaciteStockage: number;
  quantiteTotaleStockee: number;
  stocks: StockItem[];
  activitesRecentes: Activite[];
  hangar: Hangar;
  typeIntrant?: TypeIntrant;
}

@Component({
  selector: 'app-stocks',
  standalone: true,
  imports: [CommonModule, RouterLink],
  templateUrl: './stocks.component.html',
})
export class StocksComponent implements OnInit {
  private http = inject(HttpClient);

  data = signal<StockHangar | null>(null);
  erreur = signal<string | null>(null);

  ngOnInit(): void {
    this.http.get<StockHangar>('https://intrantsn-backend.onrender.com/api/stocks/mon-hangar').subscribe({
      next: (d) => this.data.set(d),
      error: () => this.erreur.set('Impossible de charger le stock.'),
    });
  }

  // Pourcentage par type d'intrant par rapport à la capacité totale du hangar
  getItemPercentage(item: StockItem): number {
    const totalCap = this.data()?.capaciteStockage || 1;
    return Math.min(100, Math.round((item.quantiteDisponible / totalCap) * 100));
  }

  // Décalage pour le tracé circulaire SVG (Rayon = 36, Circonférence ≈ 226.19)
  private hangarId: any;
  getDashOffset(percentage: number): number {
    const circumference = 2 * Math.PI * 36;
    return circumference - (percentage / 100) * circumference;
  }

  exporterPdf(): void {
    const d = this.data();
    if (!d) return;

    this.http.get<any>(`https://intrantsn-backend.onrender.com/api/rapports/hangar/${d.id}`).subscribe({
      next: (r) => this.genererPdfDepuisRapport(r),
      error: () => this.erreur.set('Erreur lors de la génération du rapport.'),
    });
  }

  private genererPdfDepuisRapport(r: any): void {
    const doc = new jsPDF();
    doc.setFontSize(16);
    doc.text(`Rapport — ${r.nomHangar}`, 14, 20);

    doc.setFontSize(10);
    doc.text(`Gestionnaire: ${r.gestionnaire ?? 'Non assigné'}`, 14, 32);
    doc.text(`Capacité: ${r.capaciteStockage} T`, 14, 38);
    doc.text(`Statut: ${r.actif ? 'Actif' : 'Inactif'}`, 14, 44);
    doc.text(
      `Distributions: ${r.nombreDistributions} (${r.quantiteTotaleDistribuee} unités)`,
      14,
      50,
    );
    doc.text(`Bénéficiaires: ${r.nombreBeneficiaires}`, 14, 56);
    doc.text(`Transferts reçus: ${r.transfertsRecus} — envoyés: ${r.transfertsEnvoyes}`, 14, 62);

    let y = 76;
    doc.setFontSize(12);
    doc.text('Stocks', 14, y);
    y += 8;
    doc.setFontSize(10);
    r.stocks.forEach((s: any) => {
      if (s.enAlerte) {
        doc.setTextColor(220, 38, 38);
        doc.text(
          `${s.typeIntrant}: ${s.quantiteDisponible} (seuil: ${s.seuilAlerte})${s.enAlerte}`,
          14,
          y,
        );
        y += 6;
      }
    });

    doc.save(`rapport-${r.nomHangar}.pdf`);
  }
}
