/**
 * Modelo de Track (canción) de Spotify.
 * Representa la información básica de una canción.
 */
export interface Track {
    /** Nombre de la canción */
    name: string;
    /** Lista de artistas de la canción */
    artists: Artist[];
    /** Álbum al que pertenece */
    album: Album;
    /** URI de Spotify (spotify:track:xxx) */
    uri?: string;
    /** Duración en milisegundos */
    duration_ms?: number;
}

/**
 * Artista de Spotify.
 * Información básica de un artista musical.
 */
export interface Artist {
    /** Nombre del artista */
    name: string;
    /** ID único en Spotify */
    id?: string;
}

/**
 * Álbum de Spotify.
 * Contiene nombre e imágenes de portada.
 */
export interface Album {
    /** Nombre del álbum */
    name: string;
    /** Imágenes de portada en diferentes tamaños */
    images: AlbumImage[];
}

/**
 * Imagen de álbum de Spotify.
 * Disponible en múltiples resoluciones.
 */
export interface AlbumImage {
    /** URL de la imagen */
    url: string;
    /** Alto en píxeles */
    height?: number;
    /** Ancho en píxeles */
    width?: number;
}

/**
 * Playlist de Spotify.
 * Colección de canciones creada por un usuario.
 */
export interface Playlist {
    /** ID único de la playlist en Spotify */
    id: string;
    /** Nombre de la playlist */
    name: string;
    /** Imágenes de portada */
    images: AlbumImage[];
    /** Información de los tracks */
    tracks: {
        /** Número total de canciones */
        total: number;
    };
}

/**
 * Respuesta de playlists de Spotify API.
 * Contiene las playlists del usuario autenticado.
 */
export interface PlaylistsResponse {
    /** Lista de playlists */
    items: Playlist[];
    /** Total de playlists disponibles */
    total: number;
}

/**
 * Item de track dentro de una playlist.
 * Wrapper que contiene el objeto Track.
 */
export interface PlaylistTrackItem {
    /** Datos del track */
    track: Track;
}

/**
 * Respuesta de tracks de una playlist de Spotify API.
 * Contiene las canciones de una playlist específica.
 */
export interface PlaylistTracksResponse {
    /** Lista de items (cada uno contiene un track) */
    items: PlaylistTrackItem[];
    /** Total de tracks en la playlist */
    total: number;
}
