package com.carbayo.gramolapp.entity;

import jakarta.persistence.Entity;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import lombok.Data;

/**
 * Entidad que almacena los precios del servicio Gramolapp.
 * Es una fila singleton (id=1) que contiene todos los precios configurables.
 * Los precios se obtienen dinámicamente desde aquí, nunca hardcodeados.
 */
@Entity
@Table(name = "pricing")
@Data
public class Pricing {
    @Id
    private Long id = 1L; // Singleton row

    /** Precio de la suscripción anual en euros */
    private Double annualSubscriptionPrice = 100.0;
    
    /** Precio de la suscripción mensual en euros */
    private Double monthlySubscriptionPrice = 120.0;
    
    /** Precio por canción solicitada por clientes en euros */
    private Double songPrice = 1.0;
}
