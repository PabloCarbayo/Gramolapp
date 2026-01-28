import { ApplicationConfig,provideZoneChangeDetection } from '@angular/core';
import { provideRouter } from '@angular/router';
import { provideHttpClient } from '@angular/common/http';

import { routes } from './app.routes';

/**
 * Configuración principal de la aplicación Angular.
 * Provee servicios esenciales: enrutamiento, HTTP client y detección de cambios.
 */
export const appConfig: ApplicationConfig = {
  providers: [
    /** Optimiza detección de cambios agrupando eventos */
    provideZoneChangeDetection({ eventCoalescing: true }),
    /** Configura el router con las rutas definidas */
    provideRouter(routes),
    /** Habilita HttpClient para comunicación con el backend */
    provideHttpClient()
  ]
};