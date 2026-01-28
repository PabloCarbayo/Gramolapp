package com.carbayo.gramola.repository;

import com.carbayo.gramola.entity.Pricing;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

/**
 * Repositorio JPA para acceso a la entidad Pricing.
 * Gestiona la fila singleton que contiene los precios del servicio.
 */
@Repository
public interface PricingRepository extends JpaRepository<Pricing, Long> {
}
