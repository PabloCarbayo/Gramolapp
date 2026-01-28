import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, Router } from '@angular/router';
import { SpotifyService } from '../../../services/spotify-service';
import { LoginService } from '../../../services/login-service';

/**
 * Componente de callback para autenticación OAuth con Spotify.
 * Procesa el código de autorización recibido en la URL y obtiene los tokens.
 */
@Component({
  selector: 'app-callback',
  imports: [CommonModule],
  templateUrl: './callback.html',
  styleUrl: './callback.css',
})
export class Callback implements OnInit {
  /** Mensaje de estado mostrado al usuario durante el proceso */
  message = 'Procesando autenticación con Spotify...';

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private spotifyService: SpotifyService,
    private loginService: LoginService
  ) {}

  /**
   * Procesa los parámetros de la URL al cargar el componente.
   * Intercambia el código de autorización por tokens de Spotify.
   */
  ngOnInit() {
    this.route.queryParams.subscribe(params => {
      const code = params['code'];
      const error = params['error'];

      if (error) {
        this.message = 'Error en la autenticación: ' + error;
        return;
      }

      if (code) {
        const currentUser = JSON.parse(localStorage.getItem('currentUser') || '{}');
        if (!currentUser || !currentUser.email) {
          this.message = 'Error: No hay usuario logueado. Asegúrate de acceder por http://127.0.0.1:4200';
          return;
        }

        // CAMBIO IMPORTANTE: Debe coincidir EXACTAMENTE con la URI usada en dashboard.ts
        const redirectUri = 'http://127.0.0.1:4200/callback';

        this.spotifyService.exchangeCode(currentUser.email, code, redirectUri).subscribe({
          next: (response) => {
            // Guardar tokens de Spotify
            localStorage.setItem('spotify_access_token', response.access_token);
            if (response.refresh_token) {
              localStorage.setItem('spotify_refresh_token', response.refresh_token);
            }
            // Redirigir al dashboard
            this.router.navigate(['/dashboard']);
          },
          error: (err) => {
            console.error('Error intercambiando token', err);
            this.message = 'Error al conectar con Spotify. Intenta de nuevo.';
          }
        });
      } else {
        this.message = 'No se recibió código de autorización.';
      }
    });
  }
}
