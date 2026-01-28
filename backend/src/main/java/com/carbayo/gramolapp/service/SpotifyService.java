package com.carbayo.gramolapp.service;

import java.util.Map;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.core.ParameterizedTypeReference;
import org.springframework.http.MediaType;
import org.springframework.stereotype.Service;
import org.springframework.util.LinkedMultiValueMap;
import org.springframework.util.MultiValueMap;
import org.springframework.web.reactive.function.BodyInserters;
import org.springframework.web.reactive.function.client.WebClient;

import com.carbayo.gramolapp.entity.User;
import com.carbayo.gramolapp.repository.UserRepository;

/**
 * Servicio para integración con la API de Spotify.
 * Gestiona autenticación OAuth y búsqueda de canciones.
 */
@Service
public class SpotifyService {

    @Autowired
    private UserRepository userRepository;

    private final WebClient webClient;

    /**
     * Constructor que configura el WebClient para Spotify.
     * @param webClientBuilder Builder de WebClient inyectado por Spring
     */
    public SpotifyService(WebClient.Builder webClientBuilder) {
        this.webClient = webClientBuilder.baseUrl("https://accounts.spotify.com").build();
    }

    /**
     * Intercambia un código de autorización por tokens de acceso.
     * Parte del flujo OAuth 2.0 Authorization Code de Spotify.
     * @param email Email del bar para obtener sus credenciales
     * @param code Código de autorización recibido de Spotify
     * @param redirectUri URI de redirección configurada en la app de Spotify
     * @return Mapa con access_token, refresh_token y expires_in
     */
    public Map<String, Object> exchangeCodeForToken(String email, String code, String redirectUri) {
        User user = userRepository.findById(email)
                .orElseThrow(() -> new RuntimeException("Usuario no encontrado"));

        MultiValueMap<String, String> formData = new LinkedMultiValueMap<>();
        formData.add("grant_type", "authorization_code");
        formData.add("code", code);
        formData.add("redirect_uri", redirectUri);
        formData.add("client_id", user.getClientId());
        formData.add("client_secret", user.getClientSecret());

        return webClient.post()
                .uri("/api/token")
                .contentType(MediaType.APPLICATION_FORM_URLENCODED)
                .body(BodyInserters.fromFormData(formData))
                .retrieve()
                .bodyToMono(new ParameterizedTypeReference<Map<String, Object>>() {})
                .block();
    }
    
    /**
     * Renueva el token de acceso usando el refresh token.
     * Necesario cuando el access token expira (cada hora).
     * @param email Email del bar para obtener sus credenciales
     * @param refreshToken Refresh token obtenido en la autorización inicial
     * @return Mapa con nuevo access_token y expires_in
     */
    public Map<String, Object> refreshToken(String email, String refreshToken) {
        User user = userRepository.findById(email)
                .orElseThrow(() -> new RuntimeException("Usuario no encontrado"));

        MultiValueMap<String, String> formData = new LinkedMultiValueMap<>();
        formData.add("grant_type", "refresh_token");
        formData.add("refresh_token", refreshToken);
        formData.add("client_id", user.getClientId());
        formData.add("client_secret", user.getClientSecret());

        return webClient.post()
                .uri("/api/token")
                .contentType(MediaType.APPLICATION_FORM_URLENCODED)
                .body(BodyInserters.fromFormData(formData))
                .retrieve()
                .bodyToMono(new ParameterizedTypeReference<Map<String, Object>>() {})
                .block();
    }

    /**
     * Busca canciones en el catálogo de Spotify.
     * Utiliza Client Credentials Flow para autenticación.
     * @param barEmail Email del bar para obtener sus credenciales de Spotify
     * @param query Término de búsqueda (artista, canción, etc.)
     * @return Resultados de búsqueda de Spotify (tracks)
     */
    public Map<String, Object> search(String barEmail, String query) {
        User user = userRepository.findById(barEmail)
                .orElseThrow(() -> new RuntimeException("Usuario no encontrado"));

        // 1. Obtener Token Client Credentials
        String token = getClientCredentialsToken(user.getClientId(), user.getClientSecret());

        // 2. Buscar en Spotify
        WebClient apiClient = WebClient.builder().baseUrl("https://api.spotify.com/v1").build();
        
        return apiClient.get()
                .uri(uriBuilder -> uriBuilder.path("/search")
                        .queryParam("q", query)
                        .queryParam("type", "track")
                        .queryParam("limit", 10)
                        .build())
                .header("Authorization", "Bearer " + token)
                .retrieve()
                .bodyToMono(new ParameterizedTypeReference<Map<String, Object>>() {})
                .block();
    }

    private String getClientCredentialsToken(String clientId, String clientSecret) {
        MultiValueMap<String, String> formData = new LinkedMultiValueMap<>();
        formData.add("grant_type", "client_credentials");
        formData.add("client_id", clientId);
        formData.add("client_secret", clientSecret);

        Map<String, Object> response = webClient.post()
                .uri("/api/token")
                .contentType(MediaType.APPLICATION_FORM_URLENCODED)
                .body(BodyInserters.fromFormData(formData))
                .retrieve()
                .bodyToMono(new ParameterizedTypeReference<Map<String, Object>>() {})
                .block();
        
        return (String) response.get("access_token");
    }
}
