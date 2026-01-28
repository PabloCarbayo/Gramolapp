import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../environments/environment';
import { QueueItem, AddToQueueRequest } from '../models';

/**
 * Servicio para gestionar la cola de reproducción del bar.
 * Comunicación con el backend para añadir, obtener y actualizar items de la cola.
 */
@Injectable({
  providedIn: 'root'
})
export class QueueService {
  private readonly apiUrl = `${environment.apiUrl}/api/queue`;

  constructor(private readonly http: HttpClient) { }

  /**
   * Obtiene la cola de reproducción de un bar.
   * Devuelve items ordenados por prioridad y fecha de creación.
   * @param barEmail Email del bar para identificar su cola
   * @returns Observable con lista de items en la cola
   */
  getQueue(barEmail: string): Observable<QueueItem[]> {
    return this.http.get<QueueItem[]>(`${this.apiUrl}/${barEmail}`);
  }

  /**
   * Añade un item individual a la cola de reproducción.
   * Usado cuando un cliente paga para poner una canción.
   * @param item Datos del item a añadir (canción, artista, etc.)
   * @returns Observable con el item creado incluyendo su ID
   */
  addToQueue(item: AddToQueueRequest): Observable<QueueItem> {
    return this.http.post<QueueItem>(`${this.apiUrl}/add`, item);
  }

  /**
   * Añade todos los tracks de una playlist a la cola.
   * Usado por el propietario del bar para cargar la música de fondo.
   * @param barEmail Email del bar propietario de la cola
   * @param items Lista de tracks de la playlist a añadir
   * @returns Observable vacío que completa al añadir todos
   */
  addPlaylist(barEmail: string, items: Partial<QueueItem>[]): Observable<void> {
    return this.http.post<void>(`${this.apiUrl}/${barEmail}/playlist`, items);
  }

  /**
   * Actualiza el estado de un item en la cola.
   * Transiciones válidas: PENDING → PLAYING → PLAYED.
   * @param id ID del item a actualizar
   * @param status Nuevo estado: 'PENDING', 'PLAYING' o 'PLAYED'
   * @returns Observable vacío que completa al actualizar
   */
  updateStatus(id: number, status: string): Observable<void> {
    return this.http.put<void>(`${this.apiUrl}/${id}/status?status=${status}`, {});
  }

  /**
   * Limpia la cola de un bar eliminando items PENDING y PLAYING.
   * Usado al cerrar sesión para resetear la cola del bar.
   * @param barEmail Email del bar cuya cola se limpiará
   * @returns Observable vacío que completa al limpiar
   */
  clearQueue(barEmail: string): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/${barEmail}/clear`);
  }
}
