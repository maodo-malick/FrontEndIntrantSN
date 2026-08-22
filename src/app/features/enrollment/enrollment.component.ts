// features/enrollment/enrollment.component.ts
import { Component, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { HttpClient } from '@angular/common/http';
import { Router } from '@angular/router';

@Component({
  selector: 'app-enrollment',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './enrollment.component.html',
})
export class EnrollmentComponent {
  private fb = inject(FormBuilder);
  private http = inject(HttpClient);
  private router = inject(Router);

  erreur = signal<string | null>(null);
  enregistrementReussi = signal(false);

  enrollmentForm = this.fb.group({
    nom: ['', Validators.required],
    prenom: ['', Validators.required],
    telephone: ['', [Validators.required, Validators.pattern(/^\+?[0-9]{9,13}$/)]],
    numeroNational: ['', Validators.required],
    region: ['', Validators.required],
    departement: ['', Validators.required],
    commune: ['', Validators.required],
    surfaceExploite: [null as number | null, [Validators.required, Validators.min(0.1)]],
    culturePrincipale: ['', Validators.required],
  });

  onSubmit(): void {
    if (this.enrollmentForm.invalid) {
      this.enrollmentForm.markAllAsTouched();
      return;
    }

    const valeurs = this.enrollmentForm.value;
    const payload = {
      nom: valeurs.nom,
      prenom: valeurs.prenom,
      telephone: valeurs.telephone,
      numeroNational: valeurs.numeroNational,
      region: valeurs.region,
      departement: valeurs.departement,
      commune: valeurs.commune,
      surfaceExploite: valeurs.surfaceExploite,
      culturePrincipale: valeurs.culturePrincipale,
    };

    this.http.post('https://intrantsn-backend.onrender.com/api/agriculteurs', payload).subscribe({
      next: () => {
        this.router.navigate(['/agriculteurs'], {
          state: { message: 'Agriculteur enrôlé avec succès.' },
        });
      },
      error: (err) => {
        let message = "Erreur lors de l'enrôlement.";
        try {
          const parsed = typeof err.error === 'string' ? JSON.parse(err.error) : err.error;
          message = parsed?.message ?? message;
        } catch {}
        this.erreur.set(message);
      },
    });
  }

  onAnnuler(): void {
    this.enrollmentForm.reset();
    this.router.navigate(['/agriculteurs']);
  }
  // État d'ouverture du menu déroulant
  isCultureDropdownOpen = false;

  // Liste des options de culture
  cultures = [
    { value: 'Arachide', label: 'Arachide' },
    { value: 'Mil', label: 'Mil' },
    { value: 'Riz', label: 'Riz' },
    { value: 'Maïs', label: 'Maïs' },
    { value: 'Sorgho', label: 'Sorgho' },
  ];

  // Sélectionner une option
  selectCulture(value: string) {
    this.enrollmentForm.get('culturePrincipale')?.setValue(value);
    this.enrollmentForm.get('culturePrincipale')?.markAsTouched();
    this.isCultureDropdownOpen = false;
  }

  // Récupérer l'élément sélectionné
  getSelectedCulture() {
    const val = this.enrollmentForm.get('culturePrincipale')?.value;
    return this.cultures.find((c) => c.value === val);
  }
}
