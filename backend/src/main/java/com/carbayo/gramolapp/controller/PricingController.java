package com.carbayo.gramolapp.controller;

import com.carbayo.gramolapp.entity.Pricing;
import com.carbayo.gramolapp.service.PricingService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

/**
 * Controlador REST para obtener los precios del servicio.
 * Expone los precios almacenados en base de datos para el frontend.
 */
@RestController
@RequestMapping("/api/prices")
@CrossOrigin(origins = "*")
public class PricingController {

    @Autowired
    private PricingService pricingService;

    /**
     * Obtiene los precios actuales del servicio.
     * Incluye suscripciones mensuales, anuales y precio por canción.
     * @return Entidad Pricing con todos los precios configurados
     */
    @GetMapping
    public Pricing getPricing() {
        return pricingService.getPricing();
    }
}
