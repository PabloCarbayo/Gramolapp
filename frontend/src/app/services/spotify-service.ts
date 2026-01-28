import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../environments/environment';
import { PlaylistsResponse, PlaylistTracksResponse } from '../models';

/** Scopes requeridos para la autenticación de Spotify */
const SPOTIFY_SCOPES = [
  'streaming',
  'user-read-email',
  'user-read-private',
  'playlist-read-private',
  'playlist-read-collaborative',
  'user-modify-playback-state',
  'user-read-playback-state'
] as const;

/**
 * Servicio para interactuar con la API de Spotify.
 * Maneja autenticación OAuth y control del reproductor.
 */
@Injectable({
  providedIn: 'root'
})
export class SpotifyService {
  private readonly apiUrl = `${environment.apiUrl}/api/spotify`;
  private readonly spotifyApiUrl = environment.spotifyApiUrl;

  constructor(private readonly http: HttpClient) { }

  /**
   * Genera la URL de autorización de Spotify OAuth
   * @param clientId - ID de cliente de Spotify
   * @param redirectUri - URI de redirección después de la autorización
   * @returns URL de autorización
   */
  getAuthUrl(clientId: string, redirectUri: string): string {
    const scopes = SPOTIFY_SCOPES.join(' ');
    const params = new URLSearchParams({
      client_id: clientId,
      response_type: 'code',
      redirect_uri: redirectUri,
      scope: scopes
    });
    return `https://accounts.spotify.com/authorize?${params.toString()}`;
  }

  /**
   * Intercambia el código de autorización OAuth por tokens de acceso.
   * Se llama después del redirect de Spotify con el código temporal.
   * @param email Email del bar para asociar los tokens
   * @param code Código de autorización de Spotify
   * @param redirectUri URI de redirección usada en la autorización
   * @returns Observable con access_token y refresh_token
   */
  exchangeCode(email: string, code: string, redirectUri: string): Observable<{ access_token: string; refresh_token: string }> {
    return this.http.post<{ access_token: string; refresh_token: string }>(
      `${this.apiUrl}/token`,
      { email, code, redirectUri }
    );
  }

  /**
   * Refresca el token de acceso usando el refresh token.
   * Usado cuando el access_token expira (cada hora aprox).
   * @param email Email del bar
   * @param refreshToken Token de refresco almacenado
   * @returns Observable con nuevo access_token
   */
  refreshToken(email: string, refreshToken: string): Observable<{ access_token: string }> {
    return this.http.post<{ access_token: string }>(
      `${this.apiUrl}/refresh`,
      { email, refreshToken }
    );
  }

  /**
   * Obtiene las playlists del usuario autenticado en Spotify.
   * @param accessToken Token de acceso OAuth de Spotify
   * @returns Observable con las playlists del usuario
   */
  getUserPlaylists(accessToken: string): Observable<PlaylistsResponse> {
    return this.http.get<PlaylistsResponse>(
      `${this.spotifyApiUrl}/me/playlists`,
      { headers: this.buildAuthHeaders(accessToken) }
    );
  }

  /**
   * Obtiene los tracks de una playlist específica.
   * @param accessToken Token de acceso OAuth de Spotify
   * @param playlistId ID de la playlist en Spotify
   * @returns Observable con los tracks de la playlist
   */
  getPlaylistTracks(accessToken: string, playlistId: string): Observable<PlaylistTracksResponse> {
    return this.http.get<PlaylistTracksResponse>(
      `${this.spotifyApiUrl}/playlists/${playlistId}/tracks`,
      { headers: this.buildAuthHeaders(accessToken) }
    );
  }

  /**
   * Inicia reproducción de un contexto (playlist, album, etc.).
   * @param accessToken Token de acceso OAuth de Spotify
   * @param deviceId ID del dispositivo de reproducción
   * @param contextUri URI del contexto a reproducir (spotify:playlist:xxx)
   * @returns Observable vacío que completa al iniciar reproducción
   */
  play(accessToken: string, deviceId: string, contextUri: string): Observable<void> {
    return this.http.put<void>(
      `${this.spotifyApiUrl}/me/player/play?device_id=${deviceId}`,
      { context_uri: contextUri },
      { headers: this.buildAuthHeaders(accessToken) }
    );
  }

  /**
   * Reproduce un track específico por su URI.
   * @param accessToken Token de acceso OAuth de Spotify
   * @param deviceId ID del dispositivo de reproducción
   * @param trackUri URI del track a reproducir (spotify:track:xxx)
   * @returns Observable vacío que completa al iniciar reproducción
   */
  playTrack(accessToken: string, deviceId: string, trackUri: string): Observable<void> {
    return this.http.put<void>(
      `${this.spotifyApiUrl}/me/player/play?device_id=${deviceId}`,
      { uris: [trackUri] },
      { headers: this.buildAuthHeaders(accessToken) }
    );
  }

  /**
   * Pausa la reproducción actual en el dispositivo.
   * @param accessToken Token de acceso OAuth de Spotify
   * @param deviceId ID del dispositivo de reproducción
   * @returns Observable vacío que completa al pausar
   */
  pause(accessToken: string, deviceId: string): Observable<void> {
    return this.http.put<void>(
      `${this.spotifyApiUrl}/me/player/pause?device_id=${deviceId}`,
      {},
      { headers: this.buildAuthHeaders(accessToken) }
    );
  }

  /**
   * Salta al siguiente track de la cola de reproducción.
   * @param accessToken Token de acceso OAuth de Spotify
   * @param deviceId ID del dispositivo de reproducción
   * @returns Observable vacío que completa al cambiar de track
   */
  next(accessToken: string, deviceId: string): Observable<void> {
    return this.http.post<void>(
      `${this.spotifyApiUrl}/me/player/next?device_id=${deviceId}`,
      {},
      { headers: this.buildAuthHeaders(accessToken) }
    );
  }

  /**
   * Vuelve al track anterior de la cola de reproducción.
   * @param accessToken Token de acceso OAuth de Spotify
   * @param deviceId ID del dispositivo de reproducción
   * @returns Observable vacío que completa al cambiar de track
   */
  previous(accessToken: string, deviceId: string): Observable<void> {
    return this.http.post<void>(
      `${this.spotifyApiUrl}/me/player/previous?device_id=${deviceId}`,
      {},
      { headers: this.buildAuthHeaders(accessToken) }
    );
  }

  /**
   * Ajusta el volumen del reproductor de Spotify.
   * @param accessToken Token de acceso OAuth de Spotify
   * @param deviceId ID del dispositivo de reproducción
   * @param volumePercent Porcentaje de volumen (0-100)
   * @returns Observable vacío que completa al ajustar volumen
   */
  setVolume(accessToken: string, deviceId: string, volumePercent: number): Observable<void> {
    return this.http.put<void>(
      `${this.spotifyApiUrl}/me/player/volume?volume_percent=${volumePercent}&device_id=${deviceId}`,
      {},
      { headers: this.buildAuthHeaders(accessToken) }
    );
  }

  /**
   * Busca canciones en Spotify a través del backend.
   * El backend usa las credenciales del bar para la búsqueda.
   * @param barEmail Email del bar para autenticación
   * @param query Término de búsqueda (artista, canción, etc.)
   * @returns Observable con resultados de búsqueda
   */
  search(barEmail: string, query: string): Observable<{ tracks: { items: unknown[] } }> {
    const params = new URLSearchParams({ barEmail, query });
    return this.http.get<{ tracks: { items: unknown[] } }>(
      `${this.apiUrl}/search?${params.toString()}`
    );
  }

  /**
   * Construye los headers de autorización para Spotify API.
   * @param accessToken Token de acceso OAuth
   * @returns HttpHeaders con Authorization Bearer
   */
  private buildAuthHeaders(accessToken: string): HttpHeaders {
    return new HttpHeaders({
      Authorization: `Bearer ${accessToken}`
    });
  }
}
