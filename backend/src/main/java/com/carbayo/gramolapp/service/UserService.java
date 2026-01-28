package com.carbayo.gramolapp.service;

import java.util.List;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.stereotype.Service;

import com.carbayo.gramolapp.entity.User;
import com.carbayo.gramolapp.repository.UserRepository;

/**
 * Servicio para gestión de usuarios (propietarios de bares).
 * Maneja registro, activación de cuentas y operaciones CRUD.
 */
@Service
public class UserService {

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private EmailService mailService;

    private BCryptPasswordEncoder passwordEncoder = new BCryptPasswordEncoder();

    /**
     * Obtiene todos los usuarios registrados.
     * @return Lista completa de usuarios
     */
    public List<User> getAllUsers() {
        return userRepository.findAll();
    }

    /**
     * Busca un usuario por su email.
     * @param id Email del usuario (identificador único)
     * @return Usuario encontrado o null si no existe
     */
    public User getUserById(String id) {
        return userRepository.findById(id).orElse(null);
    }

    /**
     * Guarda o actualiza un usuario en la base de datos.
     * @param user Usuario a guardar
     * @return Usuario guardado con datos actualizados
     */
    public User saveUser(User user) {
        return userRepository.save(user);
    }

    /**
     * Elimina un usuario por su email.
     * @param id Email del usuario a eliminar
     */
    public void deleteUser(String id) {
        userRepository.deleteById(id);
    }

    /**
     * Obtiene todos los bares con suscripción activa.
     * Usado por clientes para seleccionar dónde reproducir canciones.
     * @return Lista de bares activos
     */
    public List<User> getActiveBars() {
        return userRepository.findByActiveTrue();
    }

    /**
     * Registra un nuevo bar en el sistema.
     * Crea usuario inactivo, hashea contraseña y envía correo de confirmación.
     * @param bar Nombre del establecimiento
     * @param email Email del propietario (será el identificador)
     * @param pwd Contraseña en texto plano (se hashea antes de guardar)
     * @param clientId Client ID de Spotify del bar
     * @param clientSecret Client Secret de Spotify del bar
     * @param signature Firma digital del propietario en Base64
     * @throws Exception Si el email ya está registrado
     */
    public void register(String bar, String email, String pwd, String clientId, String clientSecret, String signature) throws Exception {
        String token = java.util.UUID.randomUUID().toString();
        // IMPORTANTE: El orden debe ser: email, barName, pwd, clientId, clientSecret,
        // token
        String encodedPwd = passwordEncoder.encode(pwd);
        User user = new User(email, bar, encodedPwd, clientId, clientSecret, token);
        user.setSignature(signature);
        this.userRepository.save(user);
        String confirmationUrl = "http://127.0.0.1:4200/payments?email=" + email + "&token=" + token;

        // Mensaje del correo
        String mensaje = "Hola " + bar + ",\n\n" +
            "Gracias por registrarte en Gramolapp.\n\n" +
            "Por favor, confirma tu cuenta y completa el pago haciendo clic en el siguiente enlace:\n\n" +
            confirmationUrl + "\n\n" +
            "Si no has solicitado este registro, ignora este correo.\n\n" +
            "Saludos,\nEl equipo de Gramolapp";


        // Enviar el correo
        try {
            this.mailService.sendEmail(email, "Confirma tu cuenta de Gramolapp", mensaje);
            System.out.println("✅ Correo enviado a: " + email);
        } catch (Exception e) {
            System.err.println("❌ Error al enviar correo: " + e.getMessage());
            // También puedes mostrar en consola para debug
            System.out.println("--- CORREO QUE SE INTENTÓ ENVIAR ---");
            System.out.println("Para: " + email);
            System.out.println("Asunto: Confirma tu cuenta de Gramolapp");
            System.out.println("Contenido:\n" + mensaje);
            System.out.println("-----------------------------------");
        }
    }

    /**
     * Confirma la cuenta de un usuario tras pago exitoso.
     * Elimina el token de verificación para evitar reuso.
     * @param email Email del usuario a confirmar
     * @param token Token de verificación que debe coincidir
     * @return true si la confirmación fue exitosa, false si token inválido
     */
    public boolean confirmUser(String email, String token) {
        return userRepository.findByToken(token)
                .map(user -> {
                    if (user.getEmail().equals(email)) {
                        user.setToken(null); // Borramos el token para que no se pueda reusar
                        userRepository.save(user);
                        return true;
                    }
                    return false;
                })
                .orElse(false);
    }

    /**
     * Verifica si un token de registro es válido.
     * Usado para validar enlaces de correos de confirmación.
     * @param token Token a verificar
     * @return true si el token existe y es válido
     */
    public boolean verifyToken(String token) {
        return userRepository.findByToken(token).isPresent();
    }
}