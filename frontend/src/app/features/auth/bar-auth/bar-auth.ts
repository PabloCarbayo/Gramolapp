import { Component } from '@angular/core';
import { Router } from '@angular/router';

/**
 * Componente de selección de acción de autenticación para bares.
 * Presenta opciones para registrarse como nuevo bar o iniciar sesión.
 */
@Component({
  selector: 'app-bar-auth',
  imports: [],
  templateUrl: './bar-auth.html',
  styleUrl: './bar-auth.css',
})
export class BarAuth {
  
  constructor(private router: Router) {}

  /**
   * Navega a la página de registro de nuevo bar.
   */
  goToRegister() {
    this.router.navigate(['/register']);
  }

  /**
   * Navega a la página de inicio de sesión.
   */
  goToLogin() {
    this.router.navigate(['/login']);
  }
}
