// features/acces-refuse/acces-refuse.component.ts
import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';

@Component({
  selector: 'app-acces-refuse',
  standalone: true,
  imports: [RouterLink],
  template: `
    <div class="flex flex-col items-center justify-center h-full text-center">
      <div
        class="h-16 w-16 rounded-full bg-red-100 text-red-600 flex items-center justify-center text-2xl mb-4"
      >
        X
      </div>
      <h1 class="text-xl font-bold text-slate-900 mb-2">Accès refusé</h1>
      <p class="text-sm text-slate-500 mb-6">
        Vous n'avez pas les droits nécessaires pour accéder à cette page.
      </p>
      <a
        routerLink="/dashboard"
        class="bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg px-4 py-2 text-sm font-medium"
      >
        Retour au Dashboard
      </a>
    </div>
  `,
})
export class AccesRefuseComponent {}
