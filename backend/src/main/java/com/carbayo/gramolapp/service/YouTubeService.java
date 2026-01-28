package com.carbayo.gramolapp.service;

import com.carbayo.gramolapp.entity.VideoCache;
import com.carbayo.gramolapp.repository.VideoCacheRepository;
import com.google.api.client.googleapis.javanet.GoogleNetHttpTransport;
import com.google.api.client.json.gson.GsonFactory;
import com.google.api.services.youtube.YouTube;
import com.google.api.services.youtube.model.SearchListResponse;
import com.google.api.services.youtube.model.SearchResult;

import lombok.extern.slf4j.Slf4j;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;
import java.util.Optional;

/**
 * Servicio para buscar videos en YouTube.
 * Implementa caché en base de datos para reducir llamadas a la API.
 */
@Slf4j
@Service
public class YouTubeService {

    private static final String APPLICATION_NAME = "Gramolapp";
    private static final String QUOTA_EXCEEDED_MESSAGE = "QUOTA_EXCEEDED: La cuota diaria de YouTube ha sido superada";
    private static final int QUOTA_EXCEEDED_STATUS = 403;

    private final String apiKey;
    private final VideoCacheRepository videoCacheRepository;

    /**
     * Constructor con inyección de dependencias.
     */
    public YouTubeService(
            @Value("${youtube.api.key}") String apiKey,
            VideoCacheRepository videoCacheRepository) {
        this.apiKey = apiKey;
        this.videoCacheRepository = videoCacheRepository;
    }

    /**
     * Obtiene el ID de un video de YouTube para una canción.
     * 
     * @param trackName  Nombre de la canción
     * @param artistName Nombre del artista
     * @return ID del video o null si no se encuentra
     */
    public String getVideoId(String trackName, String artistName) {
        String query = buildSearchQuery(trackName, artistName);
        return getVideoIdForQuery(query);
    }

    /**
     * Obtiene el ID de un video para una query de búsqueda.
     * Primero busca en caché, si no existe, busca en YouTube API.
     * 
     * @param query Query de búsqueda
     * @return ID del video o null si no se encuentra
     */
    public String getVideoIdForQuery(String query) {
        String cacheKey = normalizeQuery(query);

        // 1. Buscar en caché
        Optional<String> cachedVideoId = findInCache(cacheKey);
        if (cachedVideoId.isPresent()) {
            log.info("Video encontrado en caché: {}", cachedVideoId.get());
            return cachedVideoId.get();
        }

        // 2. Buscar en YouTube API
        return searchInYouTubeApi(query, cacheKey);
    }

    private String buildSearchQuery(String trackName, String artistName) {
        return trackName + " " + artistName + " audio";
    }

    private String normalizeQuery(String query) {
        return query.toLowerCase().trim();
    }

    private Optional<String> findInCache(String cacheKey) {
        return videoCacheRepository.findFirstBySearchKey(cacheKey)
                .map(VideoCache::getVideoId);
    }

    private String searchInYouTubeApi(String query, String cacheKey) {
        try {
            YouTube youtube = buildYouTubeClient();

            SearchListResponse response = executeSearch(youtube, query);
            List<SearchResult> results = response.getItems();

            if (results != null && !results.isEmpty()) {
                String videoId = extractVideoId(results.get(0));
                saveToCache(cacheKey, videoId);
                log.info("Video obtenido de YouTube API: {}", videoId);
                return videoId;
            }

        } catch (com.google.api.client.googleapis.json.GoogleJsonResponseException e) {
            handleGoogleApiError(e);
        } catch (Exception e) {
            log.error("Error buscando en YouTube API: {}", e.getMessage());
        }

        return null;
    }

    private YouTube buildYouTubeClient() throws Exception {
        return new YouTube.Builder(
                GoogleNetHttpTransport.newTrustedTransport(),
                GsonFactory.getDefaultInstance(),
                null)
                .setApplicationName(APPLICATION_NAME)
                .build();
    }

    private SearchListResponse executeSearch(YouTube youtube, String query) throws Exception {
        YouTube.Search.List search = youtube.search().list(List.of("id", "snippet"));
        search.setKey(apiKey);
        search.setQ(query);
        search.setType(List.of("video"));
        search.setVideoEmbeddable("true");
        search.setMaxResults(1L);

        return search.execute();
    }

    private String extractVideoId(SearchResult result) {
        return result.getId().getVideoId();
    }

    private void saveToCache(String cacheKey, String videoId) {
        VideoCache newCache = new VideoCache(cacheKey, videoId);
        videoCacheRepository.save(newCache);
    }

    private void handleGoogleApiError(
            com.google.api.client.googleapis.json.GoogleJsonResponseException e) {
        if (e.getStatusCode() == QUOTA_EXCEEDED_STATUS) {
            log.error("Cuota de YouTube API superada");
            throw new ResponseStatusException(
                    HttpStatus.TOO_MANY_REQUESTS,
                    QUOTA_EXCEEDED_MESSAGE);
        }
        log.error("Error en YouTube API: {}", e.getMessage());
    }
}
