// features/admin/dashboard-admin/dashboard-admin.component.ts
import { Component, OnInit, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { HttpClient } from '@angular/common/http';
import jsPDF from 'jspdf';

interface HangarCritique {
  nomHangar: string;
  region: string;
  pourcentage: number;
}

export interface DashboardAdmin {
  totalHangars: number;
  totalAgriculteurs: number;
  totalUtilisateurs: number;
  distributions30Jours: number;
  campagnesActives: number;
  hangarsCritiques: HangarCritique[];
  evolutionDistributions: { jour: string; quantite: number }[];
  repartitionParRegion: Record<string, number>;
  campagnesEnCours: { libelle: string; quotasGeneres: number; quotasConsommes: number }[];
}

@Component({
  selector: 'app-dashboard-admin',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './dashboard-admin.component.html',
})
export class DashboardAdminComponent implements OnInit {
  private http = inject(HttpClient);

  data = signal<DashboardAdmin | null>(null);
  region = '';
  departement = '';
  commune = '';

  ngOnInit(): void {
    this.charger();
  }

  charger(): void {
    let url = `https://intrantsn-backend.onrender.com/api/dashboard/admin?`;
    if (this.region) url += `region=${this.region}&`;
    if (this.departement) url += `departement=${this.departement}&`;
    if (this.commune) url += `commune=${this.commune}&`;

    this.http.get<DashboardAdmin>(url).subscribe({
      next: (d) => this.data.set(d),
    });
  }
  maxEvolution(): number {
    return Math.max(...(this.data()?.evolutionDistributions.map((p) => p.quantite) ?? [1]), 1);
  }

  regions(): string[] {
    return Object.keys(this.data()?.repartitionParRegion ?? {});
  }

  maxRegion(): number {
    return Math.max(...Object.values(this.data()?.repartitionParRegion ?? {}), 1);
  }
  exporterRapport(): void {
    const d = this.data();
    if (!d) return;

    const doc = new jsPDF();
    let y = 20;

    // Titre principal
    doc.setFontSize(16);
    doc.setTextColor(0, 208, 35); // Couleur #00d023
    doc.text('Rapport Dashboard Admin — IntrantSN', 14, y);

    y += 12;
    doc.setFontSize(10);
    doc.setTextColor(100, 100, 100);

    // Statistiques globales basées sur l'interface DashboardAdmin
    doc.text(`Total Hangars : ${d.totalHangars ?? 0}`, 14, y);
    y += 6;
    doc.text(`Total Agriculteurs : ${d.totalAgriculteurs ?? 0}`, 14, y);
    y += 6;
    doc.text(`Total Utilisateurs : ${d.totalUtilisateurs ?? 0}`, 14, y);
    y += 6;
    doc.text(`Distributions (30j) : ${d.distributions30Jours ?? 0}`, 14, y);
    y += 6;
    doc.text(`Campagnes actives : ${d.campagnesActives ?? 0}`, 14, y);

    y += 14;
    doc.setFontSize(12);
    doc.setTextColor(0, 0, 0);
    doc.text('Hangars critiques', 14, y);
    y += 8;

    doc.setFontSize(10);

    // Parcours de la liste des hangars critiques de l'interface DashboardAdmin
    if (d.hangarsCritiques && Array.isArray(d.hangarsCritiques)) {
      d.hangarsCritiques.forEach((h) => {
        // Sécurité anti-débordement de page
        if (y > 280) {
          doc.addPage();
          y = 20;
        }

        doc.text(`• ${h.nomHangar} (${h.region}) — ${h.pourcentage}%`, 14, y);
        y += 6;
      });
    }

    // Sauvegarde du fichier PDF
    doc.save('rapport-dashboard-admin.pdf');
  }
}
