package com.carbayo.gramolapp.entity;

import jakarta.persistence.Entity;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import jakarta.persistence.Column;
import lombok.Data;

/**
 * Entidad que representa un usuario del sistema (propietario de bar).
 * Almacena credenciales, datos de Spotify, estado de suscripción y firma digital.
 */
@Entity
@Data
@Table(name = "users")
public class User {
    /** Email del usuario, usado como identificador único */
    @Id
    private String email;
    
    /** Contraseña hasheada con BCrypt */
    @Column(nullable = false, name = "pwd")
    private String pwd;
    
    /** Nombre del establecimiento */
    @Column(nullable = false, name = "bar_name")
    private String barName;
    
    /** Client ID de la aplicación Spotify del bar */
    @Column(nullable = false, name = "client_id")
    private String clientId;
    
    /** Client Secret de la aplicación Spotify del bar */
    @Column(nullable = false, name = "client_secret")
    private String clientSecret;
    
    /** Token de verificación de email (null tras confirmación) */
    @Column(name = "creation_token")
    private String token;
    
    /** Indica si la cuenta está activa (email verificado + pago realizado) */
    @Column(name = "active", nullable = false)
    private boolean active = false;

    /** Tipo de suscripción: "MONTHLY" o "ANNUAL" */
    @Column(name = "subscription_type")
    private String subscriptionType;

    /** Fecha de expiración de la suscripción actual */
    @Column(name = "subscription_end_date")
    private java.time.LocalDate subscriptionEndDate;

    /** Token temporal para restablecer contraseña */
    @Column(name = "reset_password_token")
    private String resetPasswordToken;

    /** Fecha de expiración del token de restablecimiento */
    @Column(name = "reset_password_token_expiry")
    private java.time.LocalDateTime resetPasswordTokenExpiry;

    /** Firma digital del propietario en Base64 */
    @Column(name = "signature", columnDefinition = "MEDIUMTEXT")
    private String signature;
    
    /**
     * Constructor por defecto requerido por JPA.
     */
    public User() {}

    /**
     * Constructor completo para crear un nuevo usuario.
     * @param email Email del usuario (identificador)
     * @param barName Nombre del bar
     * @param pwd Contraseña ya hasheada
     * @param clientId Client ID de Spotify
     * @param clientSecret Client Secret de Spotify
     * @param token Token de verificación de email
     */
    public User(String email, String barName, String pwd, String clientId, String clientSecret, String token) {
        this.email = email;
        this.barName = barName;
        this.pwd = pwd;
        this.clientId = clientId;
        this.clientSecret = clientSecret;
        this.token = token;
    }

    // Getters y Setters
    public String getEmail() {
        return email;
    }

    public void setEmail(String email) {
        this.email = email;
    }

    public String getPwd() {
        return pwd;
    }

    public void setPwd(String pwd) {
        this.pwd = pwd;
    }

    public String getBarName() {
        return barName;
    }

    public void setBarName(String barName) {
        this.barName = barName;
    }

    public String getClientId() {
        return clientId;
    }

    public void setClientId(String clientId) {
        this.clientId = clientId;
    }

    public String getClientSecret() {
        return clientSecret;
    }

    public void setClientSecret(String clientSecret) {
        this.clientSecret = clientSecret;
    }

    public String getToken() {
        return token;
    }

    public void setToken(String token) {
        this.token = token;
    }

    public boolean isActive() {
        return active;
    }

    public void setActive(boolean active) {
        this.active = active;
    }

    public String getSignature() {
        return signature;
    }

    public void setSignature(String signature) {
        this.signature = signature;
    }
}