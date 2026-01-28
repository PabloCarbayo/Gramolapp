package com.carbayo.gramolapp.controller;

import java.util.Map;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import com.carbayo.gramolapp.service.YouTubeService;

/**
 * Controlador REST para integración con YouTube API.
 * Busca videos de YouTube para reproducir canciones en la gramolapp.
 */
@RestController
@RequestMapping("/api/youtube")
@CrossOrigin(origins = "*")
public class YouTubeController {

    @Autowired
    private YouTubeService youTubeService;

    /**
     * Busca el ID de un video de YouTube para una canción.
     * Primero consulta la caché local, si no existe busca en YouTube API.
     * @param query Término de búsqueda (título + artista)
     * @return ID del video encontrado o 404 si no hay resultados
     */
    @GetMapping("/video")
    public ResponseEntity<?> getVideoId(@RequestParam String query) {
        try {
            String videoId = youTubeService.getVideoIdForQuery(query);
            if (videoId != null) {
                return ResponseEntity.ok(Map.of("videoId", videoId));
            } else {
                return ResponseEntity.notFound().build();
            }
        } catch (org.springframework.web.server.ResponseStatusException e) {
            // Si es error de cuota, devolver 429 con mensaje
            if (e.getMessage().contains("QUOTA_EXCEEDED")) {
                return ResponseEntity.status(429)
                    .body(Map.of("error", "QUOTA_EXCEEDED", 
                                "message", "Cuota de YouTube superada. No se pueden reproducir más canciones por hoy."));
            }
            throw e;
        }
    }
}
