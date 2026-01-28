package com.carbayo.gramolapp.controller;

import java.util.List;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import com.carbayo.gramolapp.entity.QueueItem;
import com.carbayo.gramolapp.service.QueueService;

/**
 * Controlador REST para gestionar la cola de reproducción.
 */
@RestController
@RequestMapping("/api/queue")
@CrossOrigin(origins = "*")
public class QueueController {

    private final QueueService queueService;

    /**
     * Constructor con inyección de dependencias.
     */
    public QueueController(QueueService queueService) {
        this.queueService = queueService;
    }

    /**
     * Obtiene la cola de reproducción de un bar.
     * 
     * @param barEmail Email del bar
     * @return Lista de items ordenados por prioridad
     */
    @GetMapping("/{barEmail}")
    public ResponseEntity<List<QueueItem>> getQueue(@PathVariable String barEmail) {
        List<QueueItem> queue = queueService.getQueue(barEmail);
        return ResponseEntity.ok(queue);
    }

    /**
     * Añade un item a la cola.
     * 
     * @param item Item a añadir
     * @return El item creado con su ID
     */
    @PostMapping("/add")
    public ResponseEntity<QueueItem> addToQueue(@RequestBody QueueItem item) {
        QueueItem created = queueService.addToQueue(item);
        return ResponseEntity.ok(created);
    }

    /**
     * Añade todos los tracks de una playlist a la cola.
     * 
     * @param barEmail Email del bar
     * @param items    Lista de items a añadir
     */
    @PostMapping("/{barEmail}/playlist")
    public ResponseEntity<Void> addPlaylist(
            @PathVariable String barEmail,
            @RequestBody List<QueueItem> items) {
        queueService.addPlaylist(barEmail, items);
        return ResponseEntity.ok().build();
    }

    /**
     * Actualiza el estado de un item.
     * 
     * @param id     ID del item
     * @param status Nuevo estado (PENDING, PLAYING, PLAYED)
     */
    @PutMapping("/{id}/status")
    public ResponseEntity<Void> updateStatus(
            @PathVariable Long id,
            @RequestParam String status) {
        queueService.updateStatus(id, status);
        return ResponseEntity.ok().build();
    }

    /**
     * Limpia la cola de un bar.
     * 
     * @param barEmail Email del bar
     */
    @DeleteMapping("/{barEmail}/clear")
    public ResponseEntity<Void> clearQueue(@PathVariable String barEmail) {
        queueService.clearQueue(barEmail);
        return ResponseEntity.ok().build();
    }
}
