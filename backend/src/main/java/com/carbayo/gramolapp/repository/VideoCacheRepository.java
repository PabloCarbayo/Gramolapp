package com.carbayo.gramolapp.repository;

import com.carbayo.gramolapp.entity.VideoCache;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.Optional;

/**
 * Repositorio JPA para acceso a la caché de videos de YouTube.
 * Permite buscar videos previamente cacheados para evitar llamadas a la API.
 */
public interface VideoCacheRepository extends JpaRepository<VideoCache, Long> {
    
    /**
     * Busca el primer video cacheado por su clave de búsqueda.
     * @param searchKey Clave de búsqueda normalizada
     * @return Video cacheado si existe
     */
    Optional<VideoCache> findFirstBySearchKey(String searchKey);
}
