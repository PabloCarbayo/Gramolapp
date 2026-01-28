package com.carbayo.gramolapp.service;

import com.carbayo.gramolapp.entity.Pricing;
import com.carbayo.gramolapp.repository.PricingRepository;
import jakarta.annotation.PostConstruct;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

/**
 * Servicio para gestión de precios del sistema.
 * Garantiza que siempre exista una fila de precios en la base de datos.
 */
@Service
public class PricingService {

    @Autowired
    private PricingRepository pricingRepository;

    /**
     * Inicializa los precios por defecto si no existen.
     * Se ejecuta automáticamente al arrancar la aplicación.
     */
    @PostConstruct
    public void init() {
        if (pricingRepository.count() == 0) {
            Pricing pricing = new Pricing();
            // Default values are already set in the entity:
            // annual=100.0, monthly=120.0, song=1.0
            pricingRepository.save(pricing);
        }
    }

    /**
     * Obtiene los precios actuales del servicio.
     * Si no existe la fila, la crea con valores por defecto.
     * @return Entidad Pricing con todos los precios configurados
     */
    public Pricing getPricing() {
        return pricingRepository.findById(1L).orElseGet(() -> {
            Pricing pricing = new Pricing();
            return pricingRepository.save(pricing);
        });
    }
}
