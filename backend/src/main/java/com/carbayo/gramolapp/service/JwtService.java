package com.carbayo.gramolapp.service;

import io.jsonwebtoken.Claims;
import io.jsonwebtoken.Jwts;
import io.jsonwebtoken.SignatureAlgorithm;
import io.jsonwebtoken.security.Keys;
import jakarta.annotation.PostConstruct;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;

import java.nio.charset.StandardCharsets;
import java.security.Key;
import java.util.Date;
import java.util.HashMap;
import java.util.Map;
import java.util.function.Function;

/**
 * Servicio para generación y validación de tokens JWT.
 * Implementa autenticación stateless sin usar Spring Security.
 */
@Service
public class JwtService {

    @Value("${jwt.secret}")
    private String secretKeyString;

    private Key SECRET_KEY;

    /**
     * Inicializa la clave secreta para firma de tokens.
     * Se ejecuta automáticamente después de la inyección de dependencias.
     */
    @PostConstruct
    public void init() {
        // Aseguramos que la clave tenga longitud suficiente para HS256 (mínimo 32 bytes)
        // Si tu clave en .env es corta, esto podría fallar o ser inseguro.
        // Lo mejor es usar Keys.hmacShaKeyFor con los bytes directos.
        this.SECRET_KEY = Keys.hmacShaKeyFor(secretKeyString.getBytes(StandardCharsets.UTF_8));
    }

    /**
     * Extrae el email (subject) de un token JWT.
     * @param token Token JWT a decodificar
     * @return Email contenido en el token
     */
    public String extractEmail(String token) {
        return extractClaim(token, Claims::getSubject);
    }

    /**
     * Extrae un claim específico del token usando una función resolver.
     * @param token Token JWT a decodificar
     * @param claimsResolver Función que extrae el claim deseado
     * @param <T> Tipo del claim a extraer
     * @return Valor del claim solicitado
     */
    public <T> T extractClaim(String token, Function<Claims, T> claimsResolver) {
        final Claims claims = extractAllClaims(token);
        return claimsResolver.apply(claims);
    }

    /**
     * Genera un token JWT para un usuario.
     * El token tiene validez de 24 horas.
     * @param email Email del usuario a incluir como subject
     * @return Token JWT firmado
     */
    public String generateToken(String email) {
        return generateToken(new HashMap<>(), email);
    }

    /**
     * Genera un token JWT con claims adicionales.
     * @param extraClaims Claims personalizados a incluir en el token
     * @param email Email del usuario a incluir como subject
     * @return Token JWT firmado
     */
    public String generateToken(Map<String, Object> extraClaims, String email) {
        return Jwts.builder()
                .setClaims(extraClaims)
                .setSubject(email)
                .setIssuedAt(new Date(System.currentTimeMillis()))
                .setExpiration(new Date(System.currentTimeMillis() + 1000 * 60 * 60 * 24)) // 24 horas
                // IMPORTANTE: Forzar HS256 aquí
                .signWith(SECRET_KEY, SignatureAlgorithm.HS256)
                .compact();
    }

    /**
     * Valida si un token es válido para un usuario específico.
     * Comprueba que el email coincida y que el token no haya expirado.
     * @param token Token JWT a validar
     * @param email Email del usuario a verificar
     * @return true si el token es válido para ese usuario
     */
    public boolean isTokenValid(String token, String email) {
        final String username = extractEmail(token);
        return (username.equals(email)) && !isTokenExpired(token);
    }

    private boolean isTokenExpired(String token) {
        return extractExpiration(token).before(new Date());
    }

    private Date extractExpiration(String token) {
        return extractClaim(token, Claims::getExpiration);
    }

    private Claims extractAllClaims(String token) {
        return Jwts.parserBuilder()
                .setSigningKey(SECRET_KEY) // Usar la misma clave para validar
                .build()
                .parseClaimsJws(token)
                .getBody();
    }
}
