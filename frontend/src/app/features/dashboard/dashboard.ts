import { Component, OnInit, OnDestroy, NgZone } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { SpotifyService } from '../../services/spotify-service';
import { LoginService } from '../../services/login-service';
import { QueueService } from '../../services/queue-service';
import { HttpClient } from '@angular/common/http';
import { DomSanitizer, SafeResourceUrl } from '@angular/platform-browser';

declare global {
  interface Window {
    onSpotifyWebPlaybackSDKReady: () => void;
    Spotify: any;
    onYouTubeIframeAPIReady: () => void;
    YT: any;
  }
}

/**
 * Componente principal del dashboard para propietarios de bar.
 * Gestiona reproducción con Spotify Premium o YouTube como fallback.
 */
@Component({
  selector: 'app-dashboard',
  imports: [CommonModule],
  templateUrl: './dashboard.html',
  styleUrl: './dashboard.css',
})
export class Dashboard implements OnInit, OnDestroy {
  /** Indica si está conectado a Spotify */
  isConnected = false;
  /** Lista de playlists del usuario de Spotify */
  playlists: any[] = [];
  /** Instancia del Spotify Web Playback SDK */
  player: any;
  /** ID del dispositivo de Spotify */
  deviceId: string = '';
  /** Track actualmente en reproducción */
  currentTrack: any = null;
  /** Indica si la reproducción está pausada */
  isPaused = true;
  /** Nivel de volumen (0-100) */
  volume = 50;
  /** Indica si la cuenta de Spotify es Premium */
  isPremium = true;

  /** Firma del propietario del bar (imagen Base64) */
  ownerSignature: string | null = null;

  /** Indica si se está usando YouTube como reproductor */
  isYouTubeMode = false;
  /** Instancia del reproductor de YouTube */
  ytPlayer: any;
  /** Indica si el reproductor de YouTube está listo */
  ytPlayerReady = false;
  /** Video ID pendiente de cargar cuando el reproductor esté listo */
  pendingVideoId: string | null = null;
  /** ID del video de YouTube actualmente cargado */
  currentYouTubeVideoId: string = '';
  /** Cola local de videos de YouTube */
  youtubeQueue: any[] = [];
  /** Índice del track actual en la cola de YouTube */
  currentYouTubeTrackIndex = 0;
  /** Set de índices de tracks que fallaron al cargar */
  failedTracks = new Set<number>();
  /** Indica si se excedió la cuota de YouTube API */
  youtubeQuotaExceeded = false;

  /** Cola de reproducción del backend */
  backendQueue: any[] = [];
  /** Item actualmente en reproducción de la cola del backend */
  currentQueueItem: any = null;

  /** Controla visibilidad del modal de logout */
  showLogoutModal = false;

  constructor(
    private spotifyService: SpotifyService,
    private loginService: LoginService,
    private queueService: QueueService,
    private zone: NgZone,
    private http: HttpClient,
    private sanitizer: DomSanitizer,
    private router: Router
  ) { }

  /**
   * Inicializa el dashboard cargando firma, APIs de reproducción y cola.
   * Configura polling de la cola cada 10 segundos.
   */
  ngOnInit() {
    // Cargar firma del propietario desde localStorage
    this.loadOwnerSignature();
    
    // Cargar YouTube API siempre, incluso sin Spotify (para fallback)
    this.loadYouTubeAPI();

    const accessToken = localStorage.getItem('spotify_access_token');
    if (accessToken) {
      this.isConnected = true;
      this.loadPlaylists(accessToken);
      this.initializePlayer(accessToken);
    }
    this.loadBackendQueue();
    setInterval(() => this.loadBackendQueue(), 10000);
  }

  /**
   * Carga la firma del propietario desde localStorage
   */
  private loadOwnerSignature(): void {
    const currentUser = JSON.parse(localStorage.getItem('currentUser') || '{}');
    if (currentUser.signature) {
      this.ownerSignature = currentUser.signature;
    }
  }

  /**
   * Carga la cola de reproducción del backend y sincroniza el estado.
   * Recupera el estado de reproducción si se perdió la referencia.
   */
  loadBackendQueue() {
    const currentUser = JSON.parse(localStorage.getItem('currentUser') || '{}');
    const email = currentUser.email;
    if (email) {
      this.queueService.getQueue(email).subscribe(data => {
        console.log('Cola del backend cargada:', data);
        this.backendQueue = data;

        // Sincronizar estado si hay algo sonando y perdimos la referencia
        // Solo recuperar si realmente está reproduciéndose (tiene deviceId y es premium, o está en modo YouTube)
        if (this.backendQueue.length > 0 && this.backendQueue[0].status === 'PLAYING' && !this.currentQueueItem) {
          const playingItem = this.backendQueue[0];
          // Solo recuperar si realmente está sonando (premium con deviceId o modo YouTube activo)
          if ((this.isPremium && this.deviceId) || this.isYouTubeMode) {
            console.log('Recuperando estado de reproducción:', playingItem.title);
            this.currentQueueItem = playingItem;
            this.isPaused = false;
          } else {
            // Si no está realmente sonando, resetear el estado a PENDING para que se reproduzca
            console.log('Item marcado como PLAYING pero no está reproduciéndose. Reseteando a PENDING:', playingItem.title);
            this.queueService.updateStatus(playingItem.id, 'PENDING').subscribe(() => {
              this.loadBackendQueue();
            });
          }
        }

        this.checkAndPlayNext();
      });
    }
  }

  /**
   * Limpia recursos al destruir el componente.
   * Desconecta el reproductor de Spotify si existe.
   */
  ngOnDestroy() {
    if (this.player) {
      this.player.disconnect();
    }
  }

  /**
   * Inicia el flujo de autorización OAuth con Spotify.
   * Redirige al usuario a la página de login de Spotify.
   */
  connectSpotify() {
    const currentUser = JSON.parse(localStorage.getItem('currentUser') || '{}');
    if (currentUser && currentUser.clientId) {
      const redirectUri = 'http://127.0.0.1:4200/callback';
      window.location.href = this.spotifyService.getAuthUrl(currentUser.clientId, redirectUri);
    } else {
      alert('Error: No se encontró Client ID. Por favor relogueate.');
    }
  }

  /**
   * Carga las playlists del usuario desde Spotify API.
   * @param token Token de acceso de Spotify
   */
  loadPlaylists(token: string) {
    this.spotifyService.getUserPlaylists(token).subscribe({
      next: (data) => {
        this.playlists = data.items;
      },
      error: (err) => {
        console.error('Error cargando playlists', err);
        if (err.status === 401) {
          this.handleTokenExpiration();
        }
      }
    });
  }

  /**
   * Inicializa el Spotify Web Playback SDK.
   * Configura listeners para eventos de reproducción y errores.
   * @param token Token de acceso de Spotify
   */
  initializePlayer(token: string) {
    if (!document.getElementById('spotify-player-script')) {
      const script = document.createElement('script');
      script.id = 'spotify-player-script';
      script.src = 'https://sdk.scdn.co/spotify-player.js';
      script.async = true;
      document.body.appendChild(script);
    }

    window.onSpotifyWebPlaybackSDKReady = () => {
      this.player = new window.Spotify.Player({
        name: 'Gramolapp Web Player',
        getOAuthToken: (cb: any) => { cb(token); },
        volume: 0.5
      });

      this.player.addListener('initialization_error', ({ message }: any) => { console.error(message); });
      this.player.addListener('authentication_error', ({ message }: any) => {
        console.error(message);
        this.handleTokenExpiration();
      });
      this.player.addListener('account_error', ({ message }: any) => {
        console.error('Error de cuenta:', message);
        this.zone.run(() => {
          this.isPremium = false;
          // Si hay un item marcado como PLAYING pero no es premium, resetearlo
          if (this.currentQueueItem && this.currentQueueItem.status === 'PLAYING') {
            console.log('Cuenta no premium detectada. Reseteando item actual para usar YouTube fallback');
            this.queueService.updateStatus(this.currentQueueItem.id, 'PENDING').subscribe(() => {
              this.currentQueueItem = null;
              this.loadBackendQueue();
              setTimeout(() => this.checkAndPlayNext(), 500);
            });
          }
        });
      });
      this.player.addListener('playback_error', ({ message }: any) => { console.error(message); });

      this.player.addListener('player_state_changed', (state: any) => {
        this.zone.run(() => {
          if (!state) return;

          // Detectar fin de canción (cuando se pausa al inicio y no se puede resumir)
          if (
            state.paused &&
            state.position === 0 &&
            !state.loading &&
            state.restrictions?.disallow_resuming_reasons?.includes('not_paused')
          ) {
            if (this.currentQueueItem) {
              console.log('Canción terminada:', this.currentQueueItem.title);
              this.markAsPlayed(this.currentQueueItem);
              this.currentQueueItem = null;
            }
          }

          this.currentTrack = state.track_window.current_track;
          this.isPaused = state.paused;
        });
      });

      this.player.addListener('ready', ({ device_id }: any) => {
        console.log('Ready with Device ID', device_id);
        this.deviceId = device_id;
      });

      this.player.addListener('not_ready', ({ device_id }: any) => {
        console.log('Device ID has gone offline', device_id);
      });

      this.player.connect();
    };
  }

  /**
   * Maneja la expiración del token de Spotify.
   * Limpia el token y notifica al usuario.
   */
  handleTokenExpiration() {
    localStorage.removeItem('spotify_access_token');
    this.isConnected = false;
    alert('Tu sesión de Spotify ha expirado. Por favor conecta de nuevo.');
  }

  /**
   * Carga la API de YouTube IFrame si no está cargada.
   * Inicializa el reproductor cuando la API esté lista.
   */
  loadYouTubeAPI() {
    // Resetear el flag de ready cuando se reinicializa
    this.ytPlayerReady = false;
    this.pendingVideoId = null;

    // Verificar si ya está cargado
    if (window.YT && window.YT.Player) {
      this.initializeYouTubePlayer();
      return;
    }

    if (!document.getElementById('youtube-iframe-api')) {
      const tag = document.createElement('script');
      tag.id = 'youtube-iframe-api';
      tag.src = 'https://www.youtube.com/iframe_api';
      tag.onerror = () => {
        console.error('Error cargando YouTube IFrame API. Verifica tu conexión o bloqueadores de anuncios.');
      };
      document.body.appendChild(tag);
    }

    window.onYouTubeIframeAPIReady = () => {
      console.log('YouTube IFrame API cargada correctamente');
      this.initializeYouTubePlayer();
    };
  }

  /**
   * Inicializa el reproductor de YouTube con configuración y eventos.
   * Maneja estados de reproducción y errores automáticamente.
   */
  private initializeYouTubePlayer() {
    // Verificar que existe el elemento del DOM
    if (!document.getElementById('youtube-player')) {
      console.error('Error: No se encontró el elemento #youtube-player en el DOM');
      return;
    }

    try {
      this.ytPlayer = new window.YT.Player('youtube-player', {
        height: '360',
        width: '640',
        videoId: '',
        playerVars: {
          'playsinline': 1,
          'modestbranding': 1,
          'rel': 0
        },
        events: {
          'onReady': (event: any) => {
            console.log('✅ Reproductor de YouTube listo y disponible');
            this.zone.run(() => {
              this.ytPlayerReady = true;
            });
            // Si hay un video pendiente, cargarlo ahora
            if (this.pendingVideoId) {
              console.log('Cargando video pendiente:', this.pendingVideoId);
              this.loadVideoToPlayer(this.pendingVideoId);
              this.pendingVideoId = null;
            }
          },
          'onStateChange': (event: any) => {
            if (event.data === window.YT.PlayerState.ENDED) {
              if (this.currentQueueItem) {
                this.markAsPlayed(this.currentQueueItem);
                this.currentQueueItem = null;
              } else {
                this.playNextYouTubeTrack();
              }
            }
          },
          'onError': (event: any) => {
            const errorCode = event.data;
            console.warn('❌ Error en reproductor YouTube (código ' + errorCode + '). Saltando canción...');
            // Códigos de error comunes:
            // 100: Video no encontrado o privado
            // 101 o 150: El propietario no permite reproducir en reproductores insertados

            // Si estamos usando la cola del backend (currentQueueItem), marcar como PLAYED y pasar al siguiente
            if (this.currentQueueItem) {
              console.log('Marcando item de cola del backend como PLAYED debido a error:', this.currentQueueItem.title);
              this.markAsPlayed(this.currentQueueItem);
              this.currentQueueItem = null;
              // checkAndPlayNext se llamará automáticamente desde markAsPlayed
            } else if (this.youtubeQueue.length > 0) {
              // Si estamos usando la cola local de YouTube, manejar el error ahí
              this.zone.run(() => {
                // Marcar la canción actual como fallida (índice actual - 1)
                if (this.currentYouTubeTrackIndex > 0) {
                  this.failedTracks.add(this.currentYouTubeTrackIndex - 1);
                }
              });
              this.playNextYouTubeTrack();
            } else {
              console.warn('Error en YouTube pero no hay cola activa para continuar');
            }
          }
        }
      });
      console.log('Reproductor de YouTube inicializado correctamente (esperando onReady...)');
      // Resetear el flag - se establecerá cuando onReady se dispare
      this.ytPlayerReady = false;
    } catch (error) {
      console.error('Error inicializando reproductor de YouTube:', error);
      this.ytPlayerReady = false;
    }
  }

  /**
   * Carga un video en el reproductor de YouTube.
   * @param videoId ID del video de YouTube a cargar
   */
  private loadVideoToPlayer(videoId: string) {
    if (!this.ytPlayer) {
      console.error('Error: ytPlayer es null');
      return;
    }

    if (typeof this.ytPlayer.loadVideoById !== 'function') {
      console.error('Error: loadVideoById no es una función. Estado del reproductor:', {
        ready: this.ytPlayerReady,
        playerState: this.ytPlayer.getPlayerState ? this.ytPlayer.getPlayerState() : 'N/A'
      });
      return;
    }

    try {
      console.log('🎬 Cargando video en reproductor:', videoId);
      this.ytPlayer.loadVideoById(videoId);
      this.zone.run(() => {
        this.isPaused = false;
        this.currentYouTubeVideoId = videoId;
      });
      console.log('✅ Video cargado exitosamente:', videoId);
    } catch (error) {
      console.error('❌ Error ejecutando loadVideoById:', error);
    }
  }

  /**
   * Añade todos los tracks de una playlist a la cola del backend.
   * @param playlist Playlist de Spotify a cargar
   */
  playPlaylist(playlist: any) {
    const token = localStorage.getItem('spotify_access_token');
    if (!token) return;

    this.spotifyService.getPlaylistTracks(token, playlist.id).subscribe({
      next: (data) => {
        const tracks = data.items.map((item: any) => {
          const t = item.track;
          return {
            title: t.name,
            artist: t.artists[0].name,
            uri: t.uri,
            durationMs: t.duration_ms,
            albumArt: t.album.images[0]?.url
          };
        });



        const currentUser = JSON.parse(localStorage.getItem('currentUser') || '{}');
        this.queueService.addPlaylist(currentUser.email, tracks).subscribe({
          next: () => {
            console.log('✅ Playlist añadida a la cola');
            // Limpiar cualquier referencia a item actual si no está realmente reproduciéndose
            if (this.currentQueueItem && !this.isPremium && !this.deviceId && !this.isYouTubeMode) {
              console.log('🧹 Limpiando referencia a item que no está realmente reproduciéndose');
              this.currentQueueItem = null;
            }
            this.loadBackendQueue();
            setTimeout(() => {
              console.log('🔄 Ejecutando checkAndPlayNext después de añadir playlist');
              this.checkAndPlayNext();
            }, 1000);
          },
          error: (err) => console.error('❌ Error añadiendo playlist:', err)
        });
      },
      error: (err) => console.error('Error obteniendo canciones de playlist', err)
    });
  }

  /**
   * Verifica si hay items pendientes en la cola y reproduce el siguiente.
   * Solo reproduce si no hay nada sonando actualmente.
   */
  checkAndPlayNext() {
    if (this.backendQueue.length === 0) return;

    const nextItem = this.backendQueue[0];

    // Si el item está PENDING, lo reproducimos
    if (nextItem.status === 'PENDING') {
      // Si ya estamos reproduciendo algo (currentQueueItem no es null), no interrumpimos
      // a menos que la prioridad sea mayor? 
      // Por ahora, simple: si no hay nada sonando o lo que suena ya terminó (manejado por evento)
      if (!this.currentQueueItem) {
        console.log('checkAndPlayNext: Reproduciendo siguiente item PENDING:', nextItem.title);
        this.playQueueItem(nextItem);
      } else {
        console.log('checkAndPlayNext: Ya hay un item reproduciéndose, esperando a que termine:', this.currentQueueItem.title);
      }
    } else if (nextItem.status === 'PLAYING' && !this.currentQueueItem) {
      // Si hay un item marcado como PLAYING pero no tenemos referencia, verificar si realmente está sonando
      console.log('checkAndPlayNext: Item marcado como PLAYING pero sin referencia. Verificando...');
      if (!this.isPremium || !this.deviceId) {
        // No es premium, así que no puede estar sonando en Spotify. Resetear a PENDING
        console.log('checkAndPlayNext: Item PLAYING pero no es premium. Reseteando a PENDING');
        this.queueService.updateStatus(nextItem.id, 'PENDING').subscribe(() => {
          this.loadBackendQueue();
        });
      }
    }
  }

  /**
   * Reproduce un item de la cola del backend.
   * Usa Spotify Premium si está disponible, sino fallback a YouTube.
   * @param item Item de la cola a reproducir
   */
  playQueueItem(item: any) {
    console.log('🎵 playQueueItem: Intentando reproducir item:', item);
    console.log('🎵 playQueueItem: Estado actual - isPremium:', this.isPremium, 'deviceId:', this.deviceId, 'ytPlayer:', !!this.ytPlayer);

    if (!item.uri) {
      console.error('❌ Error: El item no tiene URI de Spotify', item);
      this.markAsPlayed(item);
      return;
    }

    console.log('🎵 Iniciando reproducción de:', item.title, 'URI:', item.uri);
    this.queueService.updateStatus(item.id, 'PLAYING').subscribe({
      next: () => {
        item.status = 'PLAYING';
        this.currentQueueItem = item;

        console.log('🎵 Estado actualizado a PLAYING. Decidiendo método de reproducción...');
        console.log('🎵 Condiciones: isPremium =', this.isPremium, ', deviceId =', this.deviceId);

        if (this.isPremium && this.deviceId) {
          const token = localStorage.getItem('spotify_access_token');
          if (token) {
            console.log('🎵 Usando Spotify Premium para reproducir:', item.title);
            this.spotifyService.playTrack(token, this.deviceId, item.uri).subscribe({
              next: () => {
                console.log('✅ Reproduciendo en Spotify:', item.title);
                this.isPaused = false;
                this.isYouTubeMode = false;
              },
              error: (err) => {
                console.error('❌ Error al reproducir track en Spotify:', err);
                // Si falla Spotify, intentamos YouTube o pasamos a la siguiente
                this.markAsPlayed(item);
              }
            });
          } else {
            console.error('❌ No hay token de Spotify');
            // Sin token, usar YouTube fallback
            this.fallbackToYouTube(item);
          }
        } else {
          console.log('🎵 No es Premium o no hay Device ID. Usando YouTube fallback');
          this.fallbackToYouTube(item);
        }
      },
      error: (err) => {
        console.error('❌ Error actualizando estado a PLAYING:', err);
      }
    });
  }

  /**
   * Reproduce un item usando YouTube como alternativa a Spotify.
   * Usado cuando no hay cuenta Premium o falla Spotify.
   * @param item Item de la cola a reproducir
   */
  private fallbackToYouTube(item: any) {
    console.log('🎵 Fallback a YouTube para:', item.title);
    this.isYouTubeMode = true;

    // Establecer currentTrack con el formato esperado por el template
    this.currentTrack = {
      name: item.title,
      artists: [{ name: item.artist }],
      album: {
        name: item.title, // Usamos el título como nombre del álbum
        images: [{ url: item.albumArt }]
      }
    };
    this.isPaused = false;

    const query = `${item.artist} - ${item.title}`;
    console.log('🎵 Query de búsqueda YouTube:', query);
    this.playYouTubeQuery(query);
  }

  /**
   * Marca un item como PLAYED y pasa al siguiente de la cola.
   * @param item Item que terminó de reproducirse
   */
  markAsPlayed(item: any) {
    console.log('📝 Marcando como PLAYED:', item.title);
    this.queueService.updateStatus(item.id, 'PLAYED').subscribe({
      next: () => {
        console.log('✅ Marcado como PLAYED exitosamente:', item.title);
        this.loadBackendQueue();
        setTimeout(() => {
          console.log('🔄 Llamando a checkAndPlayNext después de marcar como PLAYED');
          this.checkAndPlayNext();
        }, 1000);
      },
      error: (err) => {
        console.error('❌ Error marcando como PLAYED:', err);
        // Aún así, intentar pasar al siguiente
        this.loadBackendQueue();
        setTimeout(() => this.checkAndPlayNext(), 1000);
      }
    });
  }

  /**
   * Busca y reproduce un video de YouTube por query de búsqueda.
   * @param query Término de búsqueda (ej: "Artista - Canción")
   */
  playYouTubeQuery(query: string) {
    console.log('🔍 Buscando video de YouTube para:', query);

    // Verificar que el reproductor esté inicializado
    if (!this.ytPlayer) {
      console.warn('⏳ Reproductor de YouTube no está inicializado. Esperando...');
      // Esperar un poco y reintentar
      setTimeout(() => {
        if (this.ytPlayer) {
          this.playYouTubeQuery(query);
        } else {
          console.error('❌ Error: Reproductor de YouTube no disponible después de esperar');
          // Intentar inicializar de nuevo
          this.loadYouTubeAPI();
          setTimeout(() => this.playYouTubeQuery(query), 2000);
        }
      }, 1000);
      return;
    }

    // Obtener el video ID del backend
    this.http.get<any>(`http://127.0.0.1:8080/api/youtube/video?query=${encodeURIComponent(query)}`)
      .subscribe({
        next: (response) => {
          console.log('✅ Video ID obtenido:', response.videoId);

          // Si el reproductor está listo, cargar el video inmediatamente
          if (this.ytPlayerReady) {
            this.loadVideoToPlayer(response.videoId);
          } else {
            // Si no está listo, guardar el video ID para cargarlo cuando esté listo
            console.log('⏳ Reproductor aún no está listo. Guardando video ID para cargar después...');
            this.pendingVideoId = response.videoId;
            // También establecer un timeout por si acaso onReady nunca se dispara
            setTimeout(() => {
              if (!this.ytPlayerReady && this.pendingVideoId === response.videoId) {
                console.warn('⚠️ onReady no se disparó. Intentando cargar video de todas formas...');
                this.loadVideoToPlayer(response.videoId);
                this.pendingVideoId = null;
              }
            }, 5000);
          }
        },
        error: (err) => {
          console.error('Error al obtener video de YouTube desde el backend:', err);

          // Detectar errores de CORS específicamente
          if (err.status === 0 || err.message?.includes('CORS') || err.message?.includes('Failed to fetch')) {
            console.error('⚠️ ERROR DE CORS: El backend no está permitiendo peticiones desde este origen.');
            console.error('Verifica que el backend tenga configurado CORS correctamente para:', window.location.origin);
          } else if (err.status === 429) {
            console.error('⚠️ Cuota de YouTube API excedida');
            this.zone.run(() => {
              this.youtubeQuotaExceeded = true;
            });
          } else {
            console.error('Error HTTP:', err.status, err.message);
          }

          // Si hay un item en cola, marcarlo como fallido y pasar al siguiente
          if (this.currentQueueItem) {
            this.markAsPlayed(this.currentQueueItem);
            this.currentQueueItem = null;
            setTimeout(() => this.checkAndPlayNext(), 1000);
          }
        }
      });
  }

  /**
   * Inicia reproducción de una playlist completa en YouTube.
   * Carga todos los tracks y comienza desde el primero.
   * @param playlistId ID de la playlist de Spotify
   */
  startYouTubePlayback(playlistId: string) {
    const token = localStorage.getItem('spotify_access_token');
    if (!token) return;

    this.spotifyService.getPlaylistTracks(token, playlistId).subscribe({
      next: (data) => {
        this.youtubeQueue = data.items.map((item: any) => item.track);
        this.currentYouTubeTrackIndex = 0;
        this.failedTracks.clear();
        this.playNextYouTubeTrack();
      },
      error: (err) => console.error('Error obteniendo canciones de playlist', err)
    });
  }

  /**
   * Reproduce el siguiente track de la cola local de YouTube.
   * Salta tracks que fallaron anteriormente.
   */
  playNextYouTubeTrack() {
    if (this.currentYouTubeTrackIndex >= this.youtubeQueue.length) {
      console.log('Fin de la playlist');
      return;
    }

    const track = this.youtubeQueue[this.currentYouTubeTrackIndex];
    const query = `${track.artists[0].name} - ${track.name}`;
    const currentIndex = this.currentYouTubeTrackIndex;

    // Actualizar la canción actual e incrementar el índice
    this.zone.run(() => {
      this.currentTrack = track;
    });

    // Incrementar el índice ANTES de intentar cargar el video
    this.currentYouTubeTrackIndex++;

    // Verificar que el reproductor esté listo
    if (!this.ytPlayer) {
      console.warn('Reproductor de YouTube no está listo. Esperando inicialización...');
      setTimeout(() => {
        if (this.ytPlayer) {
          this.playNextYouTubeTrack();
        } else {
          console.error('Error: Reproductor de YouTube no disponible');
          this.loadYouTubeAPI();
          setTimeout(() => this.playNextYouTubeTrack(), 2000);
        }
      }, 1000);
      return;
    }

    // Llamar al backend para obtener ID de YouTube
    this.http.get<any>(`http://127.0.0.1:8080/api/youtube/video?query=${encodeURIComponent(query)}`)
      .subscribe({
        next: (response) => {
          console.log('✅ Video ID obtenido:', response.videoId);

          // Si el reproductor está listo, cargar el video inmediatamente
          if (this.ytPlayerReady) {
            this.loadVideoToPlayer(response.videoId);
          } else {
            // Si no está listo, guardar el video ID para cargarlo cuando esté listo
            console.log('⏳ Reproductor aún no está listo. Guardando video ID para cargar después...');
            this.pendingVideoId = response.videoId;
            // También establecer un timeout por si acaso onReady nunca se dispara
            setTimeout(() => {
              if (!this.ytPlayerReady && this.pendingVideoId === response.videoId) {
                console.warn('⚠️ onReady no se disparó. Intentando cargar video de todas formas...');
                this.loadVideoToPlayer(response.videoId);
                this.pendingVideoId = null;
              }
            }, 5000);
          }
        },
        error: (err) => {
          console.error('Error buscando video en YouTube:', err);

          // Detectar errores de CORS específicamente
          if (err.status === 0 || err.message?.includes('CORS') || err.message?.includes('Failed to fetch')) {
            console.error('⚠️ ERROR DE CORS: El backend no está permitiendo peticiones desde este origen.');
            console.error('Verifica que el backend tenga configurado CORS correctamente para:', window.location.origin);
            alert('Error de CORS: No se puede conectar con el backend. Verifica la consola para más detalles.');
          }

          // Verificar si es error de cuota (código 429)
          if (err.status === 429 || err.error?.error === 'QUOTA_EXCEEDED') {
            this.zone.run(() => {
              this.youtubeQuotaExceeded = true;
            });
            return; // No intentar reproducir más canciones
          }

          // Marcar la canción como fallida
          this.zone.run(() => {
            this.failedTracks.add(currentIndex);
          });
          // Si falla la búsqueda en el backend, saltar a la siguiente
          this.playNextYouTubeTrack();
        }
      });
  }

  /**
   * Alterna entre play y pausa según el reproductor activo.
   * Funciona tanto con YouTube como con Spotify.
   */
  togglePlay() {
    if (this.isYouTubeMode) {
      if (this.ytPlayer && this.ytPlayer.getPlayerState) {
        const state = this.ytPlayer.getPlayerState();
        if (state === 1) { // Playing
          this.ytPlayer.pauseVideo();
          this.isPaused = true;
        } else {
          this.ytPlayer.playVideo();
          this.isPaused = false;
        }
      }
    } else {
      this.player.togglePlay();
    }
  }

  /**
   * Salta al siguiente track de la cola.
   * Maneja tanto cola del backend como cola local de YouTube.
   */
  nextTrack() {
    console.log('⏭️ nextTrack: Botón siguiente presionado');
    
    // Si hay un item actual de la cola del backend, marcarlo como PLAYED y pasar al siguiente
    if (this.currentQueueItem) {
      console.log('⏭️ nextTrack: Hay item actual en cola del backend, marcando como PLAYED:', this.currentQueueItem.title);
      
      // Detener la reproducción actual
      if (this.isYouTubeMode && this.ytPlayer) {
        try {
          this.ytPlayer.stopVideo();
        } catch (e) {
          console.error('Error deteniendo video de YouTube:', e);
        }
      } else if (this.player) {
        try {
          this.player.pause();
        } catch (e) {
          console.error('Error pausando Spotify:', e);
        }
      }
      
      // Marcar como PLAYED y pasar al siguiente
      const itemToMark = this.currentQueueItem;
      this.currentQueueItem = null;
      this.markAsPlayed(itemToMark);
      return;
    }
    
    // Si estamos en modo YouTube con cola local (playlist sin backend)
    if (this.isYouTubeMode && this.youtubeQueue.length > 0) {
      console.log('⏭️ nextTrack: Usando cola local de YouTube');
      this.playNextYouTubeTrack();
      return;
    }
    
    // Si estamos usando Spotify Premium directo (sin cola del backend)
    if (!this.isYouTubeMode && this.player) {
      console.log('⏭️ nextTrack: Usando Spotify player directamente');
      this.player.nextTrack();
      return;
    }
    
    console.log('⏭️ nextTrack: No hay nada que saltar');
  }

  /**
   * Verifica si un track falló al cargar en YouTube.
   * @param index Índice del track en la cola
   * @returns true si el track está marcado como fallido
   */
  isTrackFailed(index: number): boolean {
    return this.failedTracks.has(index);
  }

  /**
   * Muestra el modal de confirmación de cierre de sesión
   */
  logout(): void {
    this.showLogoutModal = true;
  }

  /**
   * Cancela el cierre de sesión y oculta el modal
   */
  cancelLogout(): void {
    this.showLogoutModal = false;
  }

  /**
   * Confirma el cierre de sesión: limpia la cola y cierra sesión
   */
  confirmLogout(): void {
    const currentUser = JSON.parse(localStorage.getItem('currentUser') || '{}');
    const email = currentUser.email;

    // Limpiar la cola de reproducción en el backend
    if (email) {
      this.queueService.clearQueue(email).subscribe({
        next: () => console.log('Cola de reproducción limpiada'),
        error: (err) => console.error('Error al limpiar la cola:', err)
      });
    }

    // Limpiar el reproductor de YouTube si existe
    if (this.ytPlayer) {
      try {
        this.ytPlayer.stopVideo();
        this.ytPlayer.destroy();
      } catch (e) {
        console.error('Error al destruir el reproductor de YouTube:', e);
      }
    }

    // Desconectar el reproductor de Spotify si existe
    if (this.player) {
      try {
        this.player.disconnect();
      } catch (e) {
        console.error('Error al desconectar Spotify:', e);
      }
    }

    // Ocultar el modal
    this.showLogoutModal = false;

    // Llamar al servicio de logout (limpia localStorage)
    this.loginService.logout();

    // Redirigir a la página principal
    this.router.navigate(['/']);
  }
}
