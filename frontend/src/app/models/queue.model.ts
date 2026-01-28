/**
 * Estados posibles de un item en la cola de reproducción.
 * Transiciones: PENDING → PLAYING → PLAYED
 */
export enum QueueItemStatus {
    /** Pendiente de reproducción */
    PENDING = 'PENDING',
    /** Actualmente reproduciéndose */
    PLAYING = 'PLAYING',
    /** Ya se reprodujo */
    PLAYED = 'PLAYED'
}

/**
 * Origen de la solicitud de canción.
 * Diferencia entre música de fondo (BAR) y peticiones de clientes (CLIENT).
 */
export enum RequestedBy {
    /** Añadido por el propietario del bar (playlist) */
    BAR = 'BAR',
    /** Añadido por un cliente que pagó */
    CLIENT = 'CLIENT'
}

/**
 * Item de la cola de reproducción.
 * Representa una canción pendiente, en reproducción o ya reproducida.
 */
export interface QueueItem {
    /** ID único del item en la base de datos */
    id: number;
    /** Email del bar al que pertenece esta cola */
    barEmail: string;
    /** ID de la canción en Spotify (opcional) */
    songId?: string;
    /** URI de Spotify de la canción */
    uri: string;
    /** Título de la canción */
    title: string;
    /** Nombre del artista */
    artist: string;
    /** URL de la portada del álbum */
    albumArt: string;
    /** Duración en milisegundos */
    durationMs?: number;
    /** Quien solicitó la canción */
    requestedBy: RequestedBy;
    /** ID del pago asociado (si fue cliente) */
    paymentId?: string;
    /** Estado actual del item */
    status: QueueItemStatus;
    /** Prioridad de reproducción (menor = más prioridad) */
    priority: number;
    /** Fecha de creación en formato ISO */
    createdAt?: string;
}

/**
 * Request para añadir un nuevo item a la cola.
 * Enviado al backend cuando un cliente paga o el bar añade música.
 */
export interface AddToQueueRequest {
    /** Email del bar destino */
    barEmail: string;
    /** Título de la canción */
    title: string;
    /** Nombre del artista */
    artist: string;
    /** URI de Spotify */
    uri: string;
    /** URL de la portada */
    albumArt: string;
    /** Duración en milisegundos (opcional) */
    durationMs?: number;
    /** Origen de la solicitud */
    requestedBy: RequestedBy;
}
