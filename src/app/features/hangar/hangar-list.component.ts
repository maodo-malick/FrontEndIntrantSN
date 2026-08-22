import { Component, OnInit, inject, signal } from '@angular/core';
import { HangarService, HangarResponseDto } from './hangar.service';
import { RouterLink } from '@angular/router';
import { NgClass } from '@angular/common';
import { finalize } from 'rxjs';
import { AuthService } from '../../core/auth/auth.service';

@Component({
  selector: 'app-hangars',
  standalone: true,
  imports: [RouterLink, NgClass],
  templateUrl: './hangar-list.component.html',
})
export class HangarsListComponent implements OnInit {
  hangars = signal<HangarResponseDto[]>([]);
  loading = signal(false);
  errorMessage = signal('');
  totalCapacite = signal(0);

  currentPage = 0;
  pageSize = 12;
  totalElements = signal(0);
  regionSelectionnee = '';

  private authService = inject(AuthService);
  currentUser = this.authService.getCurrentUserValue();

  constructor(private hangarService: HangarService) {}

  ngOnInit(): void {
    this.chargerHangars();
  }

  chargerHangars(): void {
    this.loading.set(true);
    this.errorMessage.set('');

    this.hangarService
      .getHangars(this.currentPage, this.pageSize, this.regionSelectionnee)
      .pipe(finalize(() => this.loading.set(false)))
      .subscribe({
        next: (res: any) => {
          const liste = Array.isArray(res) ? res : res?.content || [];
          this.hangars.set(liste);
          this.totalElements.set(res?.totalElements || 0);
          this.totalCapacite.set(
            liste.reduce((sum: number, h: any) => sum + (h.capaciteStockage || 0), 0),
          );
        },
        error: () =>
          this.errorMessage.set('Une erreur est survenue lors du chargement des hangars.'),
      });
  }

  onRegionChange(region: string): void {
    this.regionSelectionnee = region;
    this.currentPage = 0;
    this.chargerHangars();
  }

  desactiverHangar(id: number): void {
    if (confirm('Voulez-vous vraiment désactiver ce hangar ?')) {
      this.hangarService.desactiverHangar(id).subscribe({
        next: (hangarMisAJour) => {
          const liste = this.hangars();
          const index = liste.findIndex((h) => h.id === id);
          if (index !== -1) {
            const copie = [...liste];
            copie[index] = hangarMisAJour;
            this.hangars.set(copie);
          }
        },
        error: (err: any) => console.error('Erreur lors de la désactivation', err),
      });
    }
  }

  pourcentage(h: HangarResponseDto): number {
    const q = (h as any).quantiteStockee || 0;
    return h.capaciteStockage ? Math.round((q / h.capaciteStockage) * 100) : 0;
  }

  hangarsARisque(): number {
    return this.hangars().filter((h) => this.pourcentage(h) >= 80).length;
  }

  get totalGestionnaires(): number {
    return this.hangars().filter((h: any) => h.gestionnaire != null).length;
  }

  pagePrecedente(): void {
    if (this.currentPage > 0) {
      this.currentPage--;
      this.chargerHangars();
    }
  }

  pageSuivante(): void {
    if ((this.currentPage + 1) * this.pageSize < this.totalElements()) {
      this.currentPage++;
      this.chargerHangars();
    }
  }
}
