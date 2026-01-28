package com.carbayo.gramola.repository;

import com.carbayo.gramola.entity.StripeTransaction;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

/**
 * Repositorio JPA para acceso a transacciones de Stripe.
 * Permite persistir y consultar pagos de suscripciones y canciones.
 */
@Repository
public interface StripeTransactionRepository extends JpaRepository<StripeTransaction, String> {
}