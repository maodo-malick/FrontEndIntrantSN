// features/auth/login/login.component.ts
import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { AuthService } from '../../../core/auth/auth.service';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './login.component.html',
})
export class LoginComponent {
  private fb = inject(FormBuilder);
  private authService = inject(AuthService);
  private router = inject(Router);
  motDePasseVisible = false;

  loginForm = this.fb.group({
    email: ['', [Validators.required, Validators.email]],
    motDePasse: ['', Validators.required],
  });

  erreur: string | null = null;

  onSubmit(): void {
    if (this.loginForm.invalid) return;

    const { email, motDePasse } = this.loginForm.value;
    this.authService.login(email!, motDePasse!).subscribe({
      next: (response) => {
        const destination = ['DRDR', 'ADMIN'].includes(response.role)
          ? '/admin/dashboard'
          : '/dashboard';
        this.router.navigate([destination]);
      },
      error: () => (this.erreur = 'Email ou mot de passe incorrect.'),
    });
  }
}
