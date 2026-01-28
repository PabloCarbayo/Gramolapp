import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { HttpClient } from '@angular/common/http';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';

/**
 * Componente para restablecer la contraseña usando un token.
 * El usuario llega aquí desde el enlace enviado por email.
 */
@Component({
  selector: 'app-reset-password',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  templateUrl: './reset-password.html',
  styleUrls: ['./reset-password.css']
})
export class ResetPasswordComponent implements OnInit {
  /** Token de restablecimiento recibido en la URL */
  token: string = '';
  /** Nueva contraseña elegida */
  password: string = '';
  /** Confirmación de la nueva contraseña */
  confirmPassword: string = '';
  /** Mensaje de resultado */
  message: string = '';
  /** Indica si el mensaje es de error */
  isError: boolean = false;
  /** Indica si hay una petición en curso */
  isLoading: boolean = false;

  constructor(
    private route: ActivatedRoute,
    private http: HttpClient,
    private router: Router
  ) {}

  /**
   * Extrae el token de la URL al cargar el componente.
   * Muestra error si no hay token presente.
   */
  ngOnInit() {
    this.route.queryParams.subscribe(params => {
      this.token = params['token'];
      if (!this.token) {
        this.isError = true;
        this.message = 'Token no proporcionado.';
      }
    });
  }

  /**
   * Procesa el restablecimiento de contraseña.
   * Valida que las contraseñas coincidan y envía al backend.
   */
  onSubmit() {
    if (this.password !== this.confirmPassword) {
      this.isError = true;
      this.message = 'Las contraseñas no coinciden.';
      return;
    }

    this.isLoading = true;
    this.message = '';
    this.isError = false;

    this.http.post('http://127.0.0.1:8080/api/auth/reset-password', { token: this.token, password: this.password })
      .subscribe({
        next: (res: any) => {
          this.message = res.message || 'Contraseña actualizada. Redirigiendo al login...';
          this.isLoading = false;
          setTimeout(() => {
            this.router.navigate(['/login']);
          }, 3000);
        },
        error: (err) => {
          this.isError = true;
          this.message = err.error?.error || 'Error al restablecer la contraseña.';
          this.isLoading = false;
        }
      });
  }
}
