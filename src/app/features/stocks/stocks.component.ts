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
    this.http.get<StockHangar>('http://localhost:8080/api/stocks/mon-hangar').subscribe({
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
  exportRapport(): void {
    // 1. On récupère les données
    const stockData = this.data() as any; // "as any" permet d'ignorer les erreurs TypeScript si l'interface n'est pas à jour

    // 2. On vérifie 'hangarId' (comme indiqué dans votre console !)
    if (!stockData || !stockData.hangarId) {
      console.error("Erreur : L'ID du hangar est introuvable dans les données.", stockData);
      return;
    }

    const id = stockData.hangarId;

    console.log(`Génération du rapport pour le hangar ID : ${id}`);

    // 3. Appel à l'API
    this.http.get<any>(`http://localhost:8080/api/rapports/hangar/${id}`).subscribe({
      next: (rapportDto) => {
        console.log('Données du rapport reçues :', rapportDto);
        this.genererPdfClient(rapportDto, id);
      },
      error: (err) => console.error('Erreur lors de la récupération du rapport :', err),
    });
  }
  // 1. Ajout de hangarId dans les arguments de la fonction
  private genererPdfClient(dto: RapportHangarDto, hangarId: number): void {
    const doc = new jsPDF();
    const pageHeight = doc.internal.pageSize.getHeight();
    let y = 20;

    // En-tête
    doc.setFillColor(79, 70, 229);
    doc.rect(0, 0, 210, 10, 'F');

    doc.setTextColor(255, 255, 255);
    doc.setFontSize(9);
    doc.setFont('helvetica', 'bold');
    doc.text("INTRANTSN — Plateforme de Gestion des distributions d'intrants agricole", 14, 7);

    // Titre du Hangar
    doc.setTextColor(15, 23, 42);
    doc.setFontSize(16);
    doc.text(`Rapport du Hangar : ${dto.nomHangar || 'N/A'}`, 14, y);

    doc.setFontSize(10);
    doc.setFont('helvetica', 'normal');
    doc.setTextColor(100, 116, 139);
    doc.text(
      `Gestionnaire : ${dto.gestionnaire || 'Non assigné'}   |   Statut : ${dto.actif ? 'Actif' : 'Inactif'}`,
      14,
      y + 6,
    );

    y += 18;

    // Encadré Métriques
    doc.setDrawColor(226, 232, 240);
    doc.setFillColor(248, 250, 252);
    doc.roundedRect(14, y, 182, 34, 3, 3, 'FD');

    doc.setTextColor(15, 23, 42);
    doc.setFontSize(9);
    doc.setFont('helvetica', 'bold');

    doc.text(`Capacité totale :`, 20, y + 8);
    doc.text(`Distributions effectuées :`, 20, y + 16);
    doc.text(`Quantité distribuée :`, 20, y + 24);

    doc.text(`Bénéficiaires touchés :`, 110, y + 8);
    doc.text(`Transferts reçus :`, 110, y + 16);
    doc.text(`Transferts envoyés :`, 110, y + 24);

    doc.setFont('helvetica', 'normal');
    doc.setTextColor(51, 65, 85);
    doc.text(`${dto.capaciteStockage ?? 0} T`, 65, y + 8);
    doc.text(`${dto.nombreDistributions ?? 0}`, 65, y + 16);
    doc.text(`${dto.quantiteTotaleDistribuee ?? 0} T`, 65, y + 24);

    doc.text(`${dto.nombreBeneficiaires ?? 0}`, 155, y + 8);
    doc.text(`${dto.transfertsRecus ?? 0}`, 155, y + 16);
    doc.text(`${dto.transfertsEnvoyes ?? 0}`, 155, y + 24);

    y += 44;

    // Tableau des Stocks
    doc.setFontSize(12);
    doc.setFont('helvetica', 'bold');
    doc.setTextColor(15, 23, 42);
    doc.text('État des Stocks Disponibles', 14, y);
    y += 8;

    doc.setFillColor(241, 245, 249);
    doc.rect(14, y, 182, 8, 'F');
    doc.setFontSize(9);
    doc.setTextColor(71, 85, 105);
    doc.text('Intrant', 18, y + 5.5);
    doc.text('Quantité Disponible', 100, y + 5.5);
    doc.text("Seuil d'Alerte", 150, y + 5.5);

    y += 12;

    doc.setFont('helvetica', 'normal');
    doc.setTextColor(51, 65, 85);

    if (dto.stocks && dto.stocks.length > 0) {
      dto.stocks.forEach((s) => {
        // Gestion du saut de page
        if (y > pageHeight - 15) {
          doc.addPage();
          y = 20;
        }

        // 1. Sécurisation : On garantit que ce sont bien des String, même si null/undefined
        const libelle = s.typeIntrant ? String(s.typeIntrant) : 'Intrant non défini';
        const quantite = s.quantiteDisponible !== undefined ? String(s.quantiteDisponible) : '0';
        const seuil = s.seuilAlerte !== undefined ? String(s.seuilAlerte) : '0';

        // 2. Écriture dans le PDF
        doc.text(libelle, 18, y);
        doc.text(quantite, 100, y);
        doc.text(seuil, 150, y);

        // Ligne de séparation
        doc.setDrawColor(241, 245, 249);
        doc.line(14, y + 3, 196, y + 3);

        y += 8;
      });
    } else {
      doc.text('Aucun intrant répertorié.', 18, y);
    }

    // 2. Variable correctement accessible
    const fileName = dto.nomHangar
      ? dto.nomHangar.toLowerCase().replace(/[^a-z0-9]/g, '-')
      : hangarId;
    doc.save(`rapport-${fileName}.pdf`);
  }
}
