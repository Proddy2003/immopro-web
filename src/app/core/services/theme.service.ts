import { Injectable, effect, signal } from '@angular/core';

@Injectable({ providedIn: 'root' })
export class ThemeService {
  readonly sombre = signal(localStorage.getItem('immopro_theme') === 'dark');

  constructor() {
    effect(() => {
      document.documentElement.classList.toggle('dark', this.sombre());
      localStorage.setItem('immopro_theme', this.sombre() ? 'dark' : 'light');
    });
  }

  basculer(): void {
    this.sombre.update((v) => !v);
  }
}
