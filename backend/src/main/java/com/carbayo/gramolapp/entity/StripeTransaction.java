package com.carbayo.gramolapp.entity;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import lombok.Data;

import java.util.UUID;

/**
 * Entidad que representa una transacción de pago con Stripe.
 * Almacena tanto pagos de suscripción como pagos por canción.
 */
@Entity
@Table(name = "stripe_transaction")
@Data
public class StripeTransaction {

    @Id
    @Column(length = 36)
    private String id;

    /** JSON completo de la respuesta de Stripe */
    @Column(length = 5000)
    private String data;

    /** Email del usuario que realiza el pago */
    private String userEmail;

    /** Importe en céntimos */
    private Long amount;

    /** Moneda del pago (ej: "eur") */
    private String currency;

    /** Tipo de pago: "SUBSCRIPTION" o "SONG" */
    private String type;

    /** Referencia: "MONTHLY"/"ANNUAL" para suscripción, videoId para canción */
    private String referenceId;
    
    /** Título de la canción (solo para pagos de canción) */
    private String title;
    
    /** Artista de la canción (solo para pagos de canción) */
    private String artist;
    
    /** URL de la portada del álbum */
    private String albumArt;
    
    /** URI de reproducción */
    private String uri;
    
    /** Indica si el pago fue confirmado exitosamente (true) o solo es un intento (false) */
    private boolean confirmed = false;

    /**
     * Constructor por defecto que genera un UUID único para la transacción.
     */
    public StripeTransaction() {
        this.id = UUID.randomUUID().toString();
    }
}