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

    this.http.post('http://localhost:8080/api/agriculteurs', payload).subscribe({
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
}
