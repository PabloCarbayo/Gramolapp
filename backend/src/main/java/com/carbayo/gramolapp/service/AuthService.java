package com.carbayo.gramolapp.service;

import java.util.UUID;
import java.time.LocalDateTime;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import com.carbayo.gramolapp.entity.User;
import com.carbayo.gramolapp.repository.UserRepository;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;

/**
 * Servicio de autenticación para propietarios de bares.
 * Gestiona login, recuperación y restablecimiento de contraseñas.
 */
@Service
public class AuthService {

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private EmailService mailService;

    private BCryptPasswordEncoder passwordEncoder = new BCryptPasswordEncoder();

    /**
     * Autentica a un usuario con email y contraseña.
     * Si la cuenta no está activa, reenvía el correo de confirmación.
     * @param email Email del usuario
     * @param password Contraseña en texto plano
     * @return Usuario autenticado
     * @throws Exception Si las credenciales son inválidas o la cuenta está inactiva
     */
    public User login(String email, String password) throws Exception {
        User user = userRepository.findByEmail(email);
        
        if (user == null) {
            throw new Exception("Usuario no encontrado");
        }
        
        if (!user.isActive()) {
            // Reenviar correo de confirmación
            String token = user.getToken();
            String confirmationUrl = "http://127.0.0.1:4200/payments?email=" + email + "&token=" + token;
            
            String mensaje = "Hola " + user.getBarName() + ",\n\n" +
                "Parece que intentaste iniciar sesión pero tu cuenta aún no está activa.\n\n" +
                "Por favor, completa el pago y activa tu cuenta haciendo clic en el siguiente enlace:\n\n" +
                confirmationUrl + "\n\n" +
                "Si tienes problemas, contacta con soporte.\n\n" +
                "Saludos,\nEl equipo de Gramolapp";

            try {
                mailService.sendEmail(email, "Recordatorio: Activa tu cuenta de Gramolapp", mensaje);
            } catch (Exception e) {
                System.err.println("Error al reenviar correo de activación: " + e.getMessage());
            }

            throw new Exception("Cuenta no activada. Se ha enviado un nuevo correo de confirmación a tu email.");
        }
        
        if (!passwordEncoder.matches(password, user.getPwd())) {
            throw new Exception("Contraseña incorrecta");
        }
        
        return user;
    }

    /**
     * Inicia el proceso de recuperación de contraseña.
     * Genera un token único, lo guarda en BD y envía un correo con el enlace.
     * @param email Email del usuario que quiere recuperar su contraseña
     * @throws Exception Si el email no está registrado
     */
    public void forgotPassword(String email) throws Exception {
        User user = userRepository.findByEmail(email);
        if (user == null) {
            throw new Exception("Usuario no encontrado con ese email");
        }

        String token = UUID.randomUUID().toString();
        user.setResetPasswordToken(token);
        user.setResetPasswordTokenExpiry(LocalDateTime.now().plusHours(1));
        userRepository.save(user);

        String resetUrl = "http://127.0.0.1:4200/reset-password?token=" + token;
        String message = "Hola " + user.getBarName() + ",\n\n" +
                "Has solicitado restablecer tu contraseña.\n" +
                "Haz clic en el siguiente enlace para cambiarla:\n\n" +
                resetUrl + "\n\n" +
                "Este enlace expirará en 1 hora.\n" +
                "Si no solicitaste esto, ignora este correo.\n\n" +
                "Saludos,\nEl equipo de Gramolapp";

        mailService.sendEmail(email, "Restablecimiento de Contraseña - Gramolapp", message);
    }

    /**
     * Restablece la contraseña usando un token válido.
     * El token debe existir y no haber expirado (1 hora de validez).
     * @param token Token de restablecimiento recibido por email
     * @param newPassword Nueva contraseña en texto plano
     * @throws Exception Si el token es inválido o ha expirado
     */
    public void resetPassword(String token, String newPassword) throws Exception {
        User user = userRepository.findByResetPasswordToken(token)
                .orElseThrow(() -> new Exception("Token inválido"));

        if (user.getResetPasswordTokenExpiry().isBefore(LocalDateTime.now())) {
            throw new Exception("El token ha expirado");
        }

        user.setPwd(passwordEncoder.encode(newPassword));
        user.setResetPasswordToken(null);
        user.setResetPasswordTokenExpiry(null);
        userRepository.save(user);
    }
}
