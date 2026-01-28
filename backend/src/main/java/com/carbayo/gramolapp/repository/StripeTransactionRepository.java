package com.carbayo.gramolapp.repository;

import com.carbayo.gramolapp.entity.StripeTransaction;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

/**
 * Repositorio JPA para acceso a transacciones de Stripe.
 * Permite persistir y consultar pagos de suscripciones y canciones.
 */
@Repository
public interface StripeTransactionRepository extends JpaRepository<StripeTransaction, String> {
}