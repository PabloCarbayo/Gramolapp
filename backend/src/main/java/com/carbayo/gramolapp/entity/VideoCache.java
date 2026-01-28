package com.carbayo.gramolapp.entity;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import lombok.Data;

/**
 * Entidad que almacena caché de búsquedas de videos de YouTube.
 * Reduce llamadas a la API de YouTube almacenando resultados previos.
 * También sirve como histórico de canciones solicitadas.
 */
@Entity
@Table(name = "video_cache")
@Data
public class VideoCache {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    /** Clave de búsqueda normalizada para lookup rápido */
    @Column(length = 500)
    private String searchKey;

    /** ID del video de YouTube encontrado */
    private String videoId;

    /** Nombre de la playlist (si aplica) */
    private String playlistName;

    /** Quién solicitó el video: "BAR" o "CLIENT" */
    private String requestedBy;

    /** ID del pago asociado (solo para solicitudes de clientes) */
    private String paymentId;

    /** Email del bar donde se solicitó */
    private String userEmail;

    /**
     * Constructor por defecto requerido por JPA.
     */
    public VideoCache() {}

    /**
     * Constructor para crear entrada de caché rápidamente.
     * @param searchKey Clave de búsqueda normalizada
     * @param videoId ID del video de YouTube
     */
    public VideoCache(String searchKey, String videoId) {
        this.searchKey = searchKey;
        this.videoId = videoId;
    }
}
