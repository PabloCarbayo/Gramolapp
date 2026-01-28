package com.carbayo.gramolapp.controller;

import java.util.Map;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import com.carbayo.gramolapp.service.SpotifyService;

/**
 * Controlador REST para integración con Spotify API.
 * Permite buscar canciones y gestionar tokens OAuth de Spotify.
 */
@RestController
@RequestMapping("/api/spotify")
@CrossOrigin(origins = "*")
public class SpotifyController {

    @Autowired
    private SpotifyService spotifyService;

    /**
     * Busca canciones en el catálogo de Spotify.
     * Utiliza las credenciales del bar para autenticarse con la API.
     * @param barEmail Email del bar que realiza la búsqueda
     * @param query Término de búsqueda (artista, canción, etc.)
     * @return Resultados de búsqueda de Spotify o error
     */
    @GetMapping("/search")
    public ResponseEntity<?> search(@RequestParam String barEmail, @RequestParam String query) {
        try {
            return ResponseEntity.ok(spotifyService.search(barEmail, query));
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(Map.of("error", e.getMessage()));
        }
    }

    /**
     * Intercambia un código de autorización por tokens de acceso.
     * Parte del flujo OAuth 2.0 de Spotify para obtener permisos del usuario.
     * @param payload Mapa con "email", "code" y "redirectUri"
     * @return Tokens de acceso y refresco de Spotify
     */
    @PostMapping("/token")
    public ResponseEntity<?> getToken(@RequestBody Map<String, String> payload) {
        try {
            String email = payload.get("email");
            String code = payload.get("code");
            String redirectUri = payload.get("redirectUri");
            
            Map<String, Object> response = spotifyService.exchangeCodeForToken(email, code, redirectUri);
            return ResponseEntity.ok(response);
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(Map.of("error", e.getMessage()));
        }
    }
    
    /**
     * Renueva el token de acceso usando el refresh token.
     * Necesario cuando el access token expira durante una sesión.
     * @param payload Mapa con "email" y "refreshToken"
     * @return Nuevo token de acceso válido
     */
    @PostMapping("/refresh")
    public ResponseEntity<?> refreshToken(@RequestBody Map<String, String> payload) {
        try {
            String email = payload.get("email");
            String refreshToken = payload.get("refreshToken");
            
            Map<String, Object> response = spotifyService.refreshToken(email, refreshToken);
            return ResponseEntity.ok(response);
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(Map.of("error", e.getMessage()));
        }
    }
}
