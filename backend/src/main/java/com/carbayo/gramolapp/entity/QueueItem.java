package com.carbayo.gramolapp.entity;

import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;

/**
 * Entidad que representa un item en la cola de reproducción.
 */
@Entity
@Table(name = "queue_items")
@Data
@NoArgsConstructor
public class QueueItem {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    /** Email del bar al que pertenece esta cola */
    private String barEmail;

    /** ID de Spotify de la canción */
    private String songId;

    /** URI de Spotify */
    private String uri;

    private String title;
    private String artist;
    private String albumArt;
    private Long durationMs;

    /** Quién solicitó la canción */
    @Enumerated(EnumType.STRING)
    private RequestedBy requestedBy = RequestedBy.BAR;

    /** ID del pago si fue añadido por un cliente */
    private String paymentId;

    /** Estado actual en la cola */
    @Enumerated(EnumType.STRING)
    private QueueItemStatus status = QueueItemStatus.PENDING;

    /** Prioridad: 0 = Normal (Bar), 10 = Alta (Client) */
    private Integer priority = 0;

    private LocalDateTime createdAt;

    /**
     * Constructor que inicializa valores por defecto.
     */
    public QueueItem(String barEmail, String title, String artist) {
        this.barEmail = barEmail;
        this.title = title;
        this.artist = artist;
        this.createdAt = LocalDateTime.now();
        this.status = QueueItemStatus.PENDING;
        this.requestedBy = RequestedBy.BAR;
        this.priority = 0;
    }

    /**
     * Hook de pre-persistencia para inicializar createdAt.
     */
    @jakarta.persistence.PrePersist
    protected void onCreate() {
        if (this.createdAt == null) {
            this.createdAt = LocalDateTime.now();
        }
    }
}
