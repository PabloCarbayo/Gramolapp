package com.carbayo.gramolapp.service;

import java.util.Comparator;
import java.util.List;
import java.util.stream.Collectors;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.carbayo.gramolapp.entity.QueueItem;
import com.carbayo.gramolapp.entity.QueueItemStatus;
import com.carbayo.gramolapp.entity.RequestedBy;
import com.carbayo.gramolapp.repository.QueueRepository;

import jakarta.persistence.EntityNotFoundException;

/**
 * Servicio para gestionar la cola de reproducción.
 * Maneja la lógica de negocio para añadir, ordenar y actualizar items.
 */
@Service
public class QueueService {

    private static final int CLIENT_PRIORITY = 10;
    private static final int BAR_PRIORITY = 0;

    private final QueueRepository queueRepository;

    /**
     * Constructor con inyección de dependencias.
     */
    public QueueService(QueueRepository queueRepository) {
        this.queueRepository = queueRepository;
    }

    /**
     * Obtiene la cola de un bar ordenada por prioridad.
     * 
     * Orden: PLAYING primero, luego por prioridad DESC, luego por fecha ASC.
     */
    public List<QueueItem> getQueue(String barEmail) {
        List<QueueItem> items = queueRepository.findByBarEmailAndStatusNot(
                barEmail,
                QueueItemStatus.PLAYED);

        return items.stream()
                .sorted(buildQueueComparator())
                .collect(Collectors.toList());
    }

    /**
     * Añade un item a la cola.
     * La prioridad se asigna según quién lo solicita.
     */
    public QueueItem addToQueue(QueueItem item) {
        int priority = RequestedBy.CLIENT.equals(item.getRequestedBy())
                ? CLIENT_PRIORITY
                : BAR_PRIORITY;
        item.setPriority(priority);

        return queueRepository.save(item);
    }

    /**
     * Añade todos los tracks de una playlist a la cola.
     * Primero elimina los items PENDING existentes del bar.
     */
    @Transactional
    public void addPlaylist(String barEmail, List<QueueItem> items) {
        removeExistingBarItems(barEmail);

        for (QueueItem item : items) {
            item.setBarEmail(barEmail);
            item.setRequestedBy(RequestedBy.BAR);
            item.setPriority(BAR_PRIORITY);
            item.setStatus(QueueItemStatus.PENDING);
            queueRepository.save(item);
        }
    }

    /**
     * Actualiza el estado de un item.
     * 
     * @throws EntityNotFoundException si el item no existe
     */
    public void updateStatus(Long id, String status) {
        QueueItem item = queueRepository.findById(id)
                .orElseThrow(() -> new EntityNotFoundException("QueueItem not found: " + id));

        item.setStatus(QueueItemStatus.valueOf(status));
        queueRepository.save(item);
    }

    /**
     * Limpia la cola de un bar (elimina PENDING y PLAYING).
     */
    @Transactional
    public void clearQueue(String barEmail) {
        List<QueueItem> itemsToDelete = queueRepository.findByBarEmailAndStatusNot(
                barEmail,
                QueueItemStatus.PLAYED);
        queueRepository.deleteAll(itemsToDelete);
    }

    private void removeExistingBarItems(String barEmail) {
        List<QueueItem> existingItems = queueRepository.findByBarEmailAndStatus(
                barEmail,
                QueueItemStatus.PENDING);

        existingItems.stream()
                .filter(item -> RequestedBy.BAR.equals(item.getRequestedBy()))
                .forEach(queueRepository::delete);
    }

    private Comparator<QueueItem> buildQueueComparator() {
        return Comparator
                // PLAYING primero
                .comparing((QueueItem item) -> QueueItemStatus.PLAYING.equals(item.getStatus()) ? 0 : 1)
                // Luego por prioridad descendente
                .thenComparing(QueueItem::getPriority, Comparator.reverseOrder())
                // Finalmente por fecha ascendente
                .thenComparing(QueueItem::getCreatedAt);
    }
}
