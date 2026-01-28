import { Injectable, NgZone } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, Subject, BehaviorSubject } from 'rxjs';
import { environment } from '../../environments/environment';

/** Estados del reproductor de YouTube */
export enum YouTubePlayerState {
    UNSTARTED = -1,
    ENDED = 0,
    PLAYING = 1,
    PAUSED = 2,
    BUFFERING = 3,
    CUED = 5
}

/** Respuesta de búsqueda de video */
interface VideoSearchResponse {
    videoId: string;
}

/**
 * Servicio para gestionar el reproductor de YouTube.
 * Encapsula la lógica del YouTube IFrame API.
 */
@Injectable({
    providedIn: 'root'
})
export class YouTubePlayerService {
    private player: YT.Player | null = null;
    private readonly apiUrl = `${environment.apiUrl}/api/youtube`;

    private readonly isReadySubject = new BehaviorSubject<boolean>(false);
    private readonly stateChangeSubject = new Subject<YouTubePlayerState>();
    private readonly errorSubject = new Subject<number>();

    /** Observable que indica si el reproductor está listo */
    public readonly isReady$ = this.isReadySubject.asObservable();

    /** Observable de cambios de estado del reproductor */
    public readonly stateChange$ = this.stateChangeSubject.asObservable();

    /** Observable de errores del reproductor */
    public readonly error$ = this.errorSubject.asObservable();

    private pendingVideoId: string | null = null;
    private isApiLoaded = false;

    constructor(
        private readonly zone: NgZone,
        private readonly http: HttpClient
    ) { }

    /**
     * Carga la API de YouTube IFrame si no está cargada
     */
    loadApi(): void {
        if (this.isApiLoaded || (window as any).YT?.Player) {
            this.initializePlayer();
            return;
        }

        if (!document.getElementById('youtube-iframe-api')) {
            const tag = document.createElement('script');
            tag.id = 'youtube-iframe-api';
            tag.src = 'https://www.youtube.com/iframe_api';
            tag.onerror = () => {
                console.error('Error loading YouTube IFrame API');
            };
            document.body.appendChild(tag);
        }

        (window as any).onYouTubeIframeAPIReady = () => {
            this.isApiLoaded = true;
            this.initializePlayer();
        };
    }

    /**
     * Inicializa el reproductor de YouTube en el elemento DOM especificado
     * @param elementId - ID del elemento DOM donde se montará el reproductor
     */
    private initializePlayer(elementId: string = 'youtube-player'): void {
        const container = document.getElementById(elementId);
        if (!container) {
            console.error(`YouTube player container #${elementId} not found`);
            return;
        }

        try {
            this.player = new (window as any).YT.Player(elementId, {
                height: '360',
                width: '640',
                videoId: '',
                playerVars: {
                    playsinline: 1,
                    modestbranding: 1,
                    rel: 0
                },
                events: {
                    onReady: () => this.onPlayerReady(),
                    onStateChange: (event: any) => this.onStateChange(event),
                    onError: (event: any) => this.onError(event)
                }
            });
        } catch (error) {
            console.error('Error initializing YouTube player:', error);
        }
    }

    /**
     * Callback ejecutado cuando el reproductor está listo.
     * Emite el estado de ready y carga videos pendientes si existen.
     */
    private onPlayerReady(): void {
        this.zone.run(() => {
            this.isReadySubject.next(true);
        });

        if (this.pendingVideoId) {
            this.loadVideo(this.pendingVideoId);
            this.pendingVideoId = null;
        }
    }

    /**
     * Callback ejecutado cuando cambia el estado del reproductor.
     * @param event Evento con el nuevo estado del reproductor
     */
    private onStateChange(event: any): void {
        this.zone.run(() => {
            this.stateChangeSubject.next(event.data as YouTubePlayerState);
        });
    }

    /**
     * Callback ejecutado cuando ocurre un error en el reproductor.
     * @param event Evento con el código de error
     */
    private onError(event: any): void {
        this.zone.run(() => {
            this.errorSubject.next(event.data);
        });
    }

    /**
     * Carga y reproduce un video por su ID
     * @param videoId - ID del video de YouTube
     */
    loadVideo(videoId: string): void {
        if (!this.player || !this.isReadySubject.value) {
            this.pendingVideoId = videoId;
            return;
        }

        try {
            this.player.loadVideoById(videoId);
        } catch (error) {
            console.error('Error loading video:', error);
        }
    }

    /**
     * Busca un video en YouTube a través del backend
     * @param query - Término de búsqueda
     * @returns Observable con el videoId
     */
    searchVideo(query: string): Observable<VideoSearchResponse> {
        const params = new URLSearchParams({ query });
        return this.http.get<VideoSearchResponse>(`${this.apiUrl}/video?${params.toString()}`);
    }

    /**
     * Inicia o reanuda la reproducción del video actual.
     * Si no hay video cargado, no hace nada.
     */
    play(): void {
        this.player?.playVideo();
    }

    /**
     * Pausa la reproducción del video actual.
     * Si no hay video reproduciéndose, no hace nada.
     */
    pause(): void {
        this.player?.pauseVideo();
    }

    /**
     * Obtiene el estado actual del reproductor de YouTube.
     * @returns Estado actual (PLAYING, PAUSED, etc.) o null si no hay reproductor
     */
    getState(): YouTubePlayerState | null {
        return this.player?.getPlayerState() ?? null;
    }

    /**
     * Verifica si el reproductor está actualmente reproduciendo.
     * @returns true si hay un video reproduciéndose, false en caso contrario
     */
    isPlaying(): boolean {
        return this.getState() === YouTubePlayerState.PLAYING;
    }

    /**
     * Verifica si el reproductor está inicializado y listo para usar.
     * @returns true si el reproductor está listo, false en caso contrario
     */
    isReady(): boolean {
        return this.isReadySubject.value;
    }
}

// Declaración de tipos para YouTube IFrame API
declare namespace YT {
    class Player {
        constructor(elementId: string, options: any);
        loadVideoById(videoId: string): void;
        playVideo(): void;
        pauseVideo(): void;
        getPlayerState(): number;
    }
}
