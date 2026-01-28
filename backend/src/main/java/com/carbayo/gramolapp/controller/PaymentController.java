package com.carbayo.gramolapp.controller;

import com.carbayo.gramolapp.entity.StripeTransaction;
import com.carbayo.gramolapp.service.PaymentService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;

/**
 * Controlador REST para gestión de pagos con Stripe.
 * Maneja suscripciones de bares y pagos por canción de clientes.
 */
@RestController
@RequestMapping("/payments")
@CrossOrigin(origins = "*")
public class PaymentController {

    @Autowired
    private PaymentService paymentService;

    /**
     * Crea un PaymentIntent de Stripe para una suscripción.
     * El precio se obtiene dinámicamente de la base de datos según el tipo.
     * @param email Email del bar que se suscribe
     * @param token Token de verificación del registro
     * @param type Tipo de suscripción: "MONTHLY" o "ANNUAL"
     * @return Transacción con clientSecret para completar el pago en frontend
     */
    @GetMapping("/prepay-subscription")
    public StripeTransaction prepaySubscription(
            @RequestParam String email,
            @RequestParam String token,
            @RequestParam String type) { // MONTHLY or ANNUAL
        try {
            return this.paymentService.createSubscriptionPayment(email, token, type);
        } catch (IllegalArgumentException e) {
            throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, e.getMessage());
        } catch (Exception e) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Error en el prepago: " + e.getMessage());
        }
    }

    /**
     * Crea un PaymentIntent de Stripe para pagar una canción.
     * El precio se obtiene de la tabla Pricing en base de datos.
     * @param email Email del bar donde se reproducirá la canción
     * @param videoId ID del video de YouTube
     * @param title Título de la canción
     * @param artist Nombre del artista
     * @param albumArt URL de la imagen del álbum
     * @param uri URI de reproducción
     * @return Transacción con clientSecret para completar el pago
     */
    @GetMapping("/prepay-song")
    public StripeTransaction prepaySong(
            @RequestParam String email,
            @RequestParam String videoId,
            @RequestParam String title,
            @RequestParam String artist,
            @RequestParam String albumArt,
            @RequestParam String uri) {
        try {
            return this.paymentService.createSongPayment(email, videoId, title, artist, albumArt, uri);
        } catch (Exception e) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Error en el prepago de canción: " + e.getMessage());
        }
    }

    /**
     * Confirma un pago completado exitosamente.
     * Activa la suscripción del bar o añade la canción a la cola según el tipo.
     * @param transactionId ID de la transacción a confirmar
     */
    @PostMapping("/confirm")
    public void confirm(@RequestBody String transactionId) {
        this.paymentService.confirmPayment(transactionId);
    }
}