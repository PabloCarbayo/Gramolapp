package com.carbayo.gramolapp.repository;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import com.carbayo.gramolapp.entity.QueueItem;
import com.carbayo.gramolapp.entity.QueueItemStatus;

/**
 * Repositorio para acceso a datos de la cola de reproducción.
 */
@Repository
public interface QueueRepository extends JpaRepository<QueueItem, Long> {

    /**
     * Busca items de un bar excluyendo un estado específico.
     * @param barEmail Email del bar para filtrar
     * @param status Estado a excluir de los resultados
     * @return Lista de items que no tienen el estado especificado
     */
    List<QueueItem> findByBarEmailAndStatusNot(String barEmail, QueueItemStatus status);

    /**
     * Busca items de un bar con un estado específico.
     * @param barEmail Email del bar para filtrar
     * @param status Estado requerido para los items
     * @return Lista de items que tienen el estado especificado
     */
    List<QueueItem> findByBarEmailAndStatus(String barEmail, QueueItemStatus status);
}
