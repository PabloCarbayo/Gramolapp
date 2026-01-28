package com.carbayo.gramolapp.controller;
import java.util.Map;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.CrossOrigin; // ¡Asegúrate de importar esto!
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;
import com.carbayo.gramolapp.service.UserService;

/**
 * Controlador REST para gestión de usuarios (propietarios de bares).
 * Maneja registro, verificación de email y listado de bares activos.
 */
@RestController
@RequestMapping("/api/users")
@CrossOrigin(origins = "*")
public class UserController {

    @Autowired
    private UserService userService;

    /**
     * Registra un nuevo bar en el sistema.
     * Crea el usuario inactivo y envía correo de confirmación con enlace de pago.
     * @param body Datos del registro: bar, email, pwd1, pwd2, clientId, clientSecret, signature
     * @return 200 OK si exitoso, 406 si contraseñas no coinciden, 409 si ya existe
     */
    @PostMapping("/register")
    public ResponseEntity<Void> register(@RequestBody Map<String, String> body) {
        String bar = body.get("bar");
        String email = body.get("email");
        String pwd1 = body.get("pwd1");
        String pwd2 = body.get("pwd2");
        String clientId = body.get("clientId");
        String clientSecret = body.get("clientSecret");
        String signature = body.get("signature");

        // 1. Validaciones básicas
        if (!pwd1.equals(pwd2)) {
             // Devolvemos 406 si los datos no sirven (ej. contraseñas no coinciden) [cite: 112]
            return new ResponseEntity<>(HttpStatus.NOT_ACCEPTABLE);
        }

        try {
            // 2. Llamada al servicio
            this.userService.register(bar, email, pwd1, clientId, clientSecret, signature);
            return new ResponseEntity<>(HttpStatus.OK); // 200 OK [cite: 112]
        } catch (Exception e) {
            // 409 si el usuario ya existe [cite: 112]
            return new ResponseEntity<>(HttpStatus.CONFLICT); 
        }
    }
	
    /**
     * Verifica la validez de un token de confirmación de cuenta.
     * Usado para validar que el enlace del correo de registro es válido.
     * @param code Token de verificación enviado por email
     * @return Mensaje de éxito o error según validez del token
     */
    @GetMapping("/verify")
    public ResponseEntity<String> verifyUser(@RequestParam("code") String code) {
        if (userService.verifyToken(code)) {
            return ResponseEntity.ok("Token válido.");
        } else {
            return ResponseEntity.badRequest().body("Token inválido o expirado.");
        }
    }

    /**
     * Obtiene la lista de bares con suscripción activa.
     * Usado por clientes para seleccionar en qué bar reproducir canciones.
     * @return Lista de usuarios (bares) con cuenta activa
     */
    @GetMapping("/bars")
    public ResponseEntity<java.util.List<com.carbayo.gramolapp.entity.User>> getActiveBars() {
        return ResponseEntity.ok(userService.getActiveBars());
    }
    
}