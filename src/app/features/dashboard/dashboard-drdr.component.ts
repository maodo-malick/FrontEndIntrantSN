import { Component, OnInit, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { HttpClient } from '@angular/common/http';
import { DashboardAdmin } from './dashboard-admin.component';
import {AuthService} from '../../core/auth/auth.service';
import jsPDF from 'jspdf';

@Component({
  selector: 'app-dashboard-drdr',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './dashboard-drdr.component.html',
})
export class DashboardDrdrComponent implements OnInit {
  private http = inject(HttpClient);
  private authService = inject(AuthService);
  data = signal<DashboardAdmin | null>(null);

  ngOnInit(): void {
    this.http
      .get<any>('https://intrantsn-backend.onrender.com/api/dashboard/region')
      .subscribe((d) => this.data.set(d));
  }

  maxEvolution(): number {
    return Math.max(
      ...(this.data()?.evolutionDistributions?.map((p: any) => p.quantite) ?? [1]),
      1,
    );
  }
  exporterRapport(): void {
    const region = this.authService.getCurrentUserValue()?.region;
    if (!region) return;

    this.http.get<any>(`https://intrantsn-backend.onrender.com/api/rapports/region/${region}`).subscribe({
      next: (r) => this.genererPdf(r),
      error: () => console.error('Erreur lors de la génération du rapport.'),
    });
  }
  private genererPdf(r: any): void {
    const doc = new jsPDF();
    doc.setFontSize(16);
    doc.text(`Rapport Régional — ${r.region}`, 14, 20);

    doc.setFontSize(10);
    doc.text(`Distributions totales: ${r.nombreTotalDistributions}`, 14, 32);
    doc.text(`Quantité totale distribuée: ${r.quantiteTotaleDistribuee}`, 14, 38);
    doc.text(`Bénéficiaires distincts: ${r.nombreBeneficiairesDistinctsRegion}`, 14, 44);

    let y = 58;

    r.rapportsHangars.forEach((h: any) => {
      if (y > 260) {
        doc.addPage();
        y = 20;
      }

      doc.setFontSize(12);
      doc.text(`${h.nomHangar} ${h.actif ? '' : '(inactif)'}`, 14, y);
      y += 6;

      doc.setFontSize(9);
      doc.text(`Gestionnaire: ${h.gestionnaire ?? 'Non assigné'}`, 14, y);
      y += 5;
      doc.text(`Capacité: ${h.capaciteStockage} T`, 14, y);
      y += 5;
      doc.text(
        `Distributions: ${h.nombreDistributions} (${h.quantiteTotaleDistribuee} unités)`,
        14,
        y,
      );
      y += 5;
      doc.text(`Bénéficiaires: ${h.nombreBeneficiaires}`, 14, y);
      y += 5;
      doc.text(`Transferts reçus: ${h.transfertsRecus} — envoyés: ${h.transfertsEnvoyes}`, 14, y);
      y += 5;

      h.stocks.forEach((s: any) => {
        if (s.enAlerte) {
          doc.setTextColor(220, 38, 38);
          doc.text(
            `  • ${s.typeIntrant}: ${s.quantiteDisponible} (seuil: ${s.seuilAlerte}) - [ALERTE]`,
            14,
            y,
          );
        } else {
          doc.setTextColor(70, 70, 70);
          doc.text(
            `  • ${s.typeIntrant}: ${s.quantiteDisponible} (seuil: ${s.seuilAlerte})`,
            14,
            y,
          );
        }
        y += 5;
      });

      y += 6;
    });

    doc.save(`rapport-region-${r.region}.pdf`);
  }
}
