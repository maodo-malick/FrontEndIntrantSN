import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { HangarService } from './hangar.service'
import { NgClass } from '@angular/common'; // Ajustez le chemin

@Component({
  selector: 'app-add-hangar',
  standalone: true,
  imports: [ReactiveFormsModule, NgClass],
  templateUrl: './add-hangar.component.html',
})
export class AddHangarComponent implements OnInit {
  hangarForm!: FormGroup;
  isSubmitting = false;

  constructor(
    private fb: FormBuilder,
    private hangarService: HangarService,
    private router: Router,
  ) {}

  ngOnInit(): void {
    // Retrait de codeHangar
    this.hangarForm = this.fb.group({
      nomHangar: ['', Validators.required],
      capaciteStockage: ['', [Validators.required, Validators.min(1)]],
      region: ['', Validators.required],
      departement: ['', Validators.required],
      commune: ['', Validators.required],
      adresse: ['', Validators.required],
      actif: [true],
    });

  }

  onSubmit(): void {
    if (this.hangarForm.invalid) {
      this.hangarForm.markAllAsTouched();
      return;
    }

    this.isSubmitting = true;

    this.hangarService.creerHangar(this.hangarForm.value).subscribe({
      next: () => {
        this.isSubmitting = false;
        this.router.navigate(['/admin/hangars']);
      },
      error: (err) => {
        console.error('Erreur lors de la création', err);
        this.isSubmitting = false;
      },
    });
  }

  annuler(): void {
    this.router.navigate(['/admin/hangars']);
  }
}
