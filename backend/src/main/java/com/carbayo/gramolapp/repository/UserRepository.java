package com.carbayo.gramolapp.repository;

import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;
import com.carbayo.gramolapp.entity.User;

/**
 * Repositorio JPA para acceso a usuarios (propietarios de bares).
 * Proporciona métodos de búsqueda por email, tokens y estado activo.
 */
public interface UserRepository extends JpaRepository<User, String> {
    
    /**
     * Busca un usuario por su email.
     * @param email Email del usuario
     * @return Usuario encontrado o null si no existe
     */
    User findByEmail(String email);

    /**
     * Busca un usuario por su token de verificación de email.
     * @param verificationCode Token enviado en el correo de registro
     * @return Usuario si el token es válido
     */
    Optional<User> findByToken(String verificationCode);

    /**
     * Busca un usuario por su token de restablecimiento de contraseña.
     * @param resetPasswordToken Token enviado en el correo de recuperación
     * @return Usuario si el token es válido
     */
    Optional<User> findByResetPasswordToken(String resetPasswordToken);

    /**
     * Obtiene todos los usuarios con cuenta activa.
     * @return Lista de bares con suscripción activa
     */
    java.util.List<User> findByActiveTrue();
}