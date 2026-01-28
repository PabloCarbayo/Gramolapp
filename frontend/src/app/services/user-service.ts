import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';

/**
 * Servicio para gestión de usuarios y bares.
 * Maneja el registro de nuevos bares y consulta de bares activos.
 */
@Injectable({
  providedIn: 'root'
})
export class UserService {
  /** URL base del API de usuarios */
  private readonly apiUrl = 'http://127.0.0.1:8080/api/users';

  constructor(private readonly http: HttpClient) { }

  /**
   * Registra un nuevo bar con todos sus datos incluyendo la firma del propietario
   * @param bar Nombre del bar
   * @param email Email del propietario
   * @param pwd1 Contraseña
   * @param pwd2 Confirmación de contraseña
   * @param clientId Client ID de Spotify
   * @param clientSecret Client Secret de Spotify
   * @param signature Firma del propietario en formato Base64 (opcional)
   */
  register(bar: string, email: string, pwd1: string, pwd2: string, clientId: string, clientSecret: string, signature?: string) {
    const info = {
      bar,
      email,
      pwd1,
      pwd2,
      clientId,
      clientSecret,
      signature: signature || null
    };
    
    return this.http.post(this.apiUrl + "/register", info, { responseType: 'text' as 'json' });
  }

  /**
   * Obtiene la lista de bares activos (con suscripción válida).
   * Usado por clientes para seleccionar un bar donde poner canciones.
   * @returns Observable con array de bares activos
   */
  getActiveBars() {
    return this.http.get<any[]>(this.apiUrl + "/bars");
  }
}