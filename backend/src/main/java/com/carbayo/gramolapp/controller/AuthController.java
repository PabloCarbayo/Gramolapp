package com.carbayo.gramolapp.controller;

import java.util.Map;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import com.carbayo.gramolapp.entity.User;
import com.carbayo.gramolapp.service.AuthService;
import com.carbayo.gramolapp.service.JwtService;
import com.carbayo.gramolapp.service.QueueService;

/**
 * Controlador REST para autenticación de usuarios.
 * Gestiona login, recuperación y restablecimiento de contraseñas.
 */
@RestController
@RequestMapping("/api/auth")
@CrossOrigin(origins = "*")
public class AuthController {

    @Autowired
    private AuthService authService;
    @Autowired
    private JwtService jwtService;
    @Autowired
    private QueueService queueService;

    /**
     * Autentica a un propietario de bar con email y contraseña.
     * Si las credenciales son válidas, genera un token JWT y limpia la cola de reproducción.
     * @param credentials Mapa con "email" y "password"
     * @return Token JWT y datos del usuario, o error de autenticación
     */
    @PostMapping("/login")
    public ResponseEntity<?> login(@RequestBody Map<String, String> credentials) {
        String email = credentials.get("email");
        String password = credentials.get("password");

        try {
            User user = authService.login(email, password);
            String token = jwtService.generateToken(user.getEmail());
            
            // Limpiar la cola de reproducción al iniciar sesión
            queueService.clearQueue(user.getEmail());
            
            // Crear respuesta con datos del usuario (sin contraseña)
            java.util.Map<String, Object> response = new java.util.HashMap<>();
            response.put("token", token);
            response.put("email", user.getEmail());
            response.put("barName", user.getBarName());
            response.put("clientId", user.getClientId());
            response.put("message", "Login exitoso");
            response.put("signature", user.getSignature());
            
            return ResponseEntity.ok(response);
            
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
                    .body(Map.of("error", e.getMessage()));
        }
    }

    /**
     * Inicia el proceso de recuperación de contraseña.
     * Envía un correo con un token de restablecimiento al email proporcionado.
     * @param request Mapa con "email" del usuario
     * @return Confirmación del envío o error si el email no existe
     */
    @PostMapping("/forgot-password")
    public ResponseEntity<?> forgotPassword(@RequestBody Map<String, String> request) {
        String email = request.get("email");
        try {
            authService.forgotPassword(email);
            return ResponseEntity.ok(Map.of("message", "Correo de recuperación enviado"));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST)
                    .body(Map.of("error", e.getMessage()));
        }
    }

    /**
     * Restablece la contraseña del usuario usando un token válido.
     * El token debe haberse generado previamente mediante forgot-password.
     * @param request Mapa con "token" y "password" nueva
     * @return Confirmación del cambio o error si el token es inválido/expirado
     */
    @PostMapping("/reset-password")
    public ResponseEntity<?> resetPassword(@RequestBody Map<String, String> request) {
        String token = request.get("token");
        String newPassword = request.get("password");
        try {
            authService.resetPassword(token, newPassword);
            return ResponseEntity.ok(Map.of("message", "Contraseña actualizada correctamente"));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST)
                    .body(Map.of("error", e.getMessage()));
        }
    }
}
