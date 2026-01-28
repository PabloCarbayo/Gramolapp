package com.carbayo.gramolapp.entity;

/**
 * Estados posibles de un item en la cola de reproducción.
 */
public enum QueueItemStatus {
    /** Pendiente de reproducir */
    PENDING,

    /** Reproduciéndose actualmente */
    PLAYING,

    /** Ya reproducido */
    PLAYED
}
