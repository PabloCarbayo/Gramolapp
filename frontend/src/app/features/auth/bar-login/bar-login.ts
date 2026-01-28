import { Component } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { LoginService } from '../../../services/login-service';

/**
 * Componente de inicio de sesión para propietarios de bares.
 * Maneja la autenticación con email y contraseña contra el backend.
 */
@Component({
  selector: 'app-bar-login',
  imports: [CommonModule, FormsModule, RouterLink],
  templateUrl: './bar-login.html',
  styleUrl: './bar-login.css',
})
export class BarLogin {
  /** Email del bar para autenticación */
  email: string = '';
  /** Contraseña del bar */
  password: string = '';
  /** Mensaje de error a mostrar al usuario */
  errorMessage: string = '';
  /** Indica si hay una petición de login en curso */
  isLoading: boolean = false;

  constructor(
    private router: Router,
    private loginService: LoginService
  ) {}

  /**
   * Procesa el intento de inicio de sesión.
   * Valida campos, envía credenciales al backend y redirige al dashboard si tiene éxito.
   */
  onLogin() {
    if (!this.email || !this.password) {
      this.errorMessage = 'Por favor, completa todos los campos';
      return;
    }

    this.isLoading = true;
    this.errorMessage = '';

    this.loginService.login(this.email, this.password).subscribe({
      next: (response) => {
        console.log('Login exitoso:', response);
        this.router.navigate(['/dashboard']);
      },
      error: (error) => {
        this.isLoading = false;
        console.error('Error en login:', error);
        
        if (error.status === 0) {
          this.errorMessage = 'No se pudo conectar con el servidor';
        } else if (error.error?.error) {
          this.errorMessage = error.error.error;
        } else {
          this.errorMessage = 'Error al iniciar sesión. Intenta de nuevo';
        }
      }
    });
  }
}
