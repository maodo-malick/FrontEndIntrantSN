// core/auth/auth.service.ts
import { Injectable,inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { BehaviorSubject, Observable, tap } from 'rxjs';

export interface CurrentUser {
  id: number;
  email: string;
  role: 'ADMIN' | 'DRDR' | 'GESTIONNAIRE' | 'DISTRIBUTEUR';
  region: string;
}

interface AuthResponse {
  token: string;
  id: number;
  email: string;
  role: CurrentUser['role'];
  region: string;
}

@Injectable({ providedIn: 'root' })
export class AuthService {
  private apiUrl = 'https://intrantsn-backend.onrender.com/api/auth';
  private http = inject(HttpClient);

  private currentUserSubject = new BehaviorSubject<CurrentUser | null>(
    this.lireUserDepuisStorage(),
  );
  currentUser$ = this.currentUserSubject.asObservable();

  login(email: string, motDePasse: string): Observable<AuthResponse> {
    return this.http.post<AuthResponse>(`${this.apiUrl}/login`, { email, motDePasse }).pipe(
      tap((response) => {
        localStorage.setItem('token', response.token);
        const user: CurrentUser = {
          id: response.id,
          email: response.email,
          role: response.role,
          region:response.region
        };
        localStorage.setItem('currentUser', JSON.stringify(user));
        this.currentUserSubject.next(user);
      }),
    );
  }

  logout(): void {
    localStorage.removeItem('token');
    localStorage.removeItem('currentUser');
    this.currentUserSubject.next(null);
  }

  isLoggedIn(): boolean {
    return !!localStorage.getItem('token');
  }

  getToken(): string | null {
    return localStorage.getItem('token');
  }

  private lireUserDepuisStorage(): CurrentUser | null {
    const data = localStorage.getItem('currentUser');
    return data ? JSON.parse(data) : null;
  }

  getCurrentUserValue(): CurrentUser | null {
    return this.currentUserSubject.value;
  }
}
