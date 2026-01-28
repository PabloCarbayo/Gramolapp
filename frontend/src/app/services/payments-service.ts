import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../environments/environment';

/** Respuesta de precios del backend */
export interface PriceInfo {
  id: number;
  type: string;
  amount: number;
  description?: string;
}

/** Respuesta de prepago - contiene los datos de la transacción de Stripe */
export interface PrepayResponse {
  id: string;
  clientSecret: string;
  transactionId: string;
  data: string; // JSON string que contiene client_secret
}

/**
 * Servicio para gestionar pagos con Stripe.
 * Maneja prepagos de suscripciones y canciones individuales.
 */
@Injectable({
  providedIn: 'root'
})
export class PaymentsService {
  private readonly paymentsUrl = `${environment.apiUrl}/payments`;
  private readonly pricesUrl = `${environment.apiUrl}/api/prices`;

  constructor(private readonly http: HttpClient) { }

  /**
   * Obtiene los precios configurados en el backend.
   * Incluye precios de suscripciones (mensual/anual) y por canción.
   * @returns Observable con array de precios disponibles
   */
  getPrices(): Observable<PriceInfo[]> {
    return this.http.get<PriceInfo[]>(this.pricesUrl);
  }

  /**
   * Prepara un pago de suscripción para activar la cuenta del bar.
   * Crea un PaymentIntent en Stripe con el precio correspondiente al plan.
   * @param email Email del bar que realiza el pago
   * @param token Token de verificación del email
   * @param type Tipo de suscripción: 'MONTHLY' o 'ANNUAL'
   * @returns Observable con datos de la transacción incluyendo clientSecret
   */
  prepaySubscription(email: string, token: string, type: string): Observable<PrepayResponse> {
    const params = new URLSearchParams({ email, token, type });
    return this.http.get<PrepayResponse>(`${this.paymentsUrl}/prepay-subscription?${params.toString()}`);
  }

  /**
   * Prepara un pago genérico por una cantidad especificada.
   * Método de respaldo para pagos personalizados.
   * @param email Email del usuario que realiza el pago
   * @param token Token de autenticación
   * @param amount Cantidad a pagar en céntimos (ej: 100 = 1€)
   * @returns Observable con datos de la transacción
   */
  prepay(email: string, token: string, amount: number): Observable<PrepayResponse> {
    const params = new URLSearchParams({
      email,
      token,
      amount: amount.toString()
    });
    return this.http.get<PrepayResponse>(`${this.paymentsUrl}/prepay?${params.toString()}`);
  }

  /**
   * Prepara un pago para añadir una canción a la cola del bar.
   * El precio se obtiene del backend (tipo SONG en tabla Pricing).
   * @param email Email del bar donde se añadirá la canción
   * @param videoId ID del video de YouTube para reproducción
   * @param title Título de la canción
   * @param artist Nombre del artista
   * @param albumArt URL de la imagen de portada
   * @param uri URI de Spotify para identificación
   * @returns Observable con datos de la transacción
   */
  prepaySong(
    email: string,
    videoId: string,
    title: string,
    artist: string,
    albumArt: string,
    uri: string
  ): Observable<PrepayResponse> {
    const params = new URLSearchParams({
      email,
      videoId,
      title,
      artist,
      albumArt,
      uri
    });
    return this.http.get<PrepayResponse>(`${this.paymentsUrl}/prepay-song?${params.toString()}`);
  }

  /**
   * Confirma un pago después de que Stripe lo procese exitosamente.
   * Activa la suscripción del bar o añade la canción a la cola según el tipo.
   * @param transactionId ID de la transacción a confirmar (devuelto por prepay*)
   * @returns Observable vacío que completa al confirmar
   */
  confirm(transactionId: string): Observable<void> {
    return this.http.post<void>(`${this.paymentsUrl}/confirm`, transactionId);
  }
}