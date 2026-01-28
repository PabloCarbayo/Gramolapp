import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { HttpClient } from '@angular/common/http';
import { RouterLink } from '@angular/router';

/**
 * Componente para solicitar recuperación de contraseña.
 * Envía un email con token de restablecimiento al usuario.
 */
@Component({
  selector: 'app-forgot-password',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  templateUrl: './forgot-password.html',
  styleUrls: ['./forgot-password.css']
})
export class ForgotPasswordComponent {
  /** Email del usuario que olvidó su contraseña */
  email: string = '';
  /** Mensaje de resultado (error o éxito) */
  message: string = '';
  /** Indica si el mensaje es de error */
  isError: boolean = false;
  /** Indica si hay una petición en curso */
  isLoading: boolean = false;

  constructor(private http: HttpClient) {}

  /**
   * Envía solicitud de recuperación de contraseña al backend.
   * El backend enviará un email con el enlace de restablecimiento.
   */
  onSubmit() {
    this.isLoading = true;
    this.message = '';
    this.isError = false;

    this.http.post('http://127.0.0.1:8080/api/auth/forgot-password', { email: this.email })
      .subscribe({
        next: (res: any) => {
          this.message = res.message || 'Correo enviado. Revisa tu bandeja de entrada.';
          this.isLoading = false;
        },
        error: (err) => {
          this.isError = true;
          this.message = err.error?.error || 'Error al enviar la solicitud.';
          this.isLoading = false;
        }
      });
  }
}
