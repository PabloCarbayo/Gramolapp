import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, BehaviorSubject } from 'rxjs';
import { tap } from 'rxjs/operators';
import { environment } from '../../environments/environment';
import { LoginResponse, CurrentUser } from '../models';

/** Key para almacenar el usuario en localStorage */
const CURRENT_USER_KEY = 'currentUser';

/**
 * Servicio de autenticación para bares.
 * Maneja login, logout y estado del usuario actual.
 */
@Injectable({
  providedIn: 'root'
})
export class LoginService {
  private readonly apiUrl = `${environment.apiUrl}/api/auth`;
  private readonly currentUserSubject = new BehaviorSubject<CurrentUser | null>(null);

  /** Observable del usuario actual */
  public readonly currentUser$ = this.currentUserSubject.asObservable();

  constructor(private readonly http: HttpClient) {
    this.loadStoredUser();
  }

  /**
   * Carga el usuario almacenado en localStorage si existe
   */
  private loadStoredUser(): void {
    try {
      const storedUser = localStorage.getItem(CURRENT_USER_KEY);
      if (storedUser) {
        this.currentUserSubject.next(JSON.parse(storedUser));
      }
    } catch (error) {
      console.error('Error loading stored user:', error);
      localStorage.removeItem(CURRENT_USER_KEY);
    }
  }

  /**
   * Inicia sesión con email y contraseña
   * @param email - Email del bar
   * @param password - Contraseña
   * @returns Observable con la respuesta del login
   */
  login(email: string, password: string): Observable<LoginResponse> {
    return this.http
      .post<LoginResponse>(`${this.apiUrl}/login`, { email, password })
      .pipe(
        tap((response) => {
          const user: CurrentUser = {
            email: response.email,
            barName: response.barName,
            clientId: response.clientId,
            signature: response.signature
          };
          localStorage.setItem(CURRENT_USER_KEY, JSON.stringify(user));
          this.currentUserSubject.next(user);
        })
      );
  }

  /**
   * Cierra la sesión actual del bar.
   * Limpia tokens de localStorage y resetea el estado del usuario.
   */
  logout(): void {
    localStorage.removeItem(CURRENT_USER_KEY);
    localStorage.removeItem('spotify_access_token');
    this.currentUserSubject.next(null);
  }

  /**
   * Verifica si hay un usuario autenticado.
   * @returns true si hay un usuario logueado, false en caso contrario
   */
  isAuthenticated(): boolean {
    return this.currentUserSubject.value !== null;
  }

  /**
   * Obtiene el usuario actualmente autenticado.
   * @returns Datos del usuario actual o null si no hay sesión
   */
  getCurrentUser(): CurrentUser | null {
    return this.currentUserSubject.value;
  }
}
