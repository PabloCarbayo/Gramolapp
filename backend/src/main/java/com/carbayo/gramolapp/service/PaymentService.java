package com.carbayo.gramolapp.service;

import com.stripe.*;
import com.carbayo.gramolapp.entity.*;
import com.carbayo.gramolapp.repository.StripeTransactionRepository;
import com.carbayo.gramolapp.repository.UserRepository;
import com.carbayo.gramolapp.repository.VideoCacheRepository;
import com.stripe.exception.StripeException;
import com.stripe.model.PaymentIntent;
import com.stripe.param.PaymentIntentCreateParams;

import jakarta.annotation.PostConstruct;

import org.springframework.stereotype.Service;
import org.springframework.beans.factory.annotation.*;

/**
 * Servicio para gestión de pagos con Stripe.
 * Maneja la creación de PaymentIntents y confirmación de pagos.
 */
@Service
public class PaymentService {

    @Value("${stripe.api.key}")
    private String stripeApiKey;

    @Autowired
    private StripeTransactionRepository transactionRepository;

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private PricingService pricingService;

    @Autowired
    private VideoCacheRepository videoCacheRepository;

    @Autowired
    private QueueService queueService;

    /**
     * Inicializa la API key de Stripe al arrancar el servicio.
     * Se ejecuta automáticamente después de la inyección de dependencias.
     */
    @PostConstruct
    public void init() {
        Stripe.apiKey = this.stripeApiKey;
        if (this.stripeApiKey == null || this.stripeApiKey.isEmpty()) {
            System.err.println("❌ ERROR: La API Key de Stripe está vacía o nula.");
        } else {
            System.out.println("✅ Stripe API Key configurada correctamente.");
        }
    }

    /**
     * Crea un PaymentIntent para una suscripción de bar.
     * El precio se obtiene dinámicamente de la base de datos según el tipo.
     * @param userEmail Email del bar que se suscribe
     * @param token Token de verificación del registro
     * @param subscriptionType Tipo: "MONTHLY" o "ANNUAL"
     * @return Transacción con clientSecret para completar pago en frontend
     * @throws StripeException Si hay error con la API de Stripe
     */
    public StripeTransaction createSubscriptionPayment(String userEmail, String token, String subscriptionType)
            throws StripeException {
        User user = userRepository.findByToken(token)
                .orElseThrow(() -> new IllegalArgumentException("Token inválido o expirado"));

        if (!user.getEmail().equals(userEmail)) {
            throw new IllegalArgumentException("El email no coincide con el token");
        }

        Pricing pricing = pricingService.getPricing();
        Double price = 0.0;
        if ("ANNUAL".equalsIgnoreCase(subscriptionType)) {
            price = pricing.getAnnualSubscriptionPrice();
        } else if ("MONTHLY".equalsIgnoreCase(subscriptionType)) {
            price = pricing.getMonthlySubscriptionPrice();
        } else {
            throw new IllegalArgumentException("Tipo de suscripción inválido: " + subscriptionType);
        }

        long amountInCents = (long) (price * 100);

        PaymentIntentCreateParams params = PaymentIntentCreateParams.builder()
                .setCurrency("eur")
                .setAmount(amountInCents)
                .putMetadata("type", "SUBSCRIPTION")
                .putMetadata("subscriptionType", subscriptionType)
                .putMetadata("userEmail", userEmail)
                .build();

        PaymentIntent intent = PaymentIntent.create(params);

        StripeTransaction transaction = new StripeTransaction();
        transaction.setAmount(amountInCents);
        transaction.setCurrency("eur");
        transaction.setUserEmail(userEmail);
        transaction.setData(intent.toJson());
        transaction.setType("SUBSCRIPTION");
        transaction.setReferenceId(subscriptionType);

        return transactionRepository.save(transaction);
    }

    /**
     * Crea un PaymentIntent para el pago de una canción.
     * El precio se obtiene de la tabla Pricing en base de datos.
     * @param userEmail Email del bar donde se reproducirá la canción
     * @param videoId ID del video de YouTube
     * @param title Título de la canción
     * @param artist Nombre del artista
     * @param albumArt URL de la portada del álbum
     * @param uri URI de reproducción
     * @return Transacción con clientSecret para completar pago
     * @throws StripeException Si hay error con la API de Stripe
     */
    public StripeTransaction createSongPayment(String userEmail, String videoId, String title, String artist,
            String albumArt, String uri) throws StripeException {
        Pricing pricing = pricingService.getPricing();
        Double price = pricing.getSongPrice();
        long amountInCents = (long) (price * 100);

        PaymentIntentCreateParams params = PaymentIntentCreateParams.builder()
                .setCurrency("eur")
                .setAmount(amountInCents)
                .putMetadata("type", "SONG")
                .putMetadata("videoId", videoId)
                .putMetadata("userEmail", userEmail)
                .build();

        PaymentIntent intent = PaymentIntent.create(params);

        StripeTransaction transaction = new StripeTransaction();
        transaction.setAmount(amountInCents);
        transaction.setCurrency("eur");
        transaction.setUserEmail(userEmail);
        transaction.setData(intent.toJson());
        transaction.setType("SONG");
        transaction.setReferenceId(videoId);
        transaction.setTitle(title);
        transaction.setArtist(artist);
        transaction.setAlbumArt(albumArt);
        transaction.setUri(uri);

        return transactionRepository.save(transaction);
    }

    /**
     * Confirma un pago completado exitosamente.
     * Para suscripciones: activa la cuenta y establece fecha de expiración.
     * Para canciones: añade el item a la cola de reproducción y guarda en historial.
     * @param transactionId ID de la transacción a confirmar
     */
    public void confirmPayment(String transactionId) {
        transactionRepository.findById(transactionId).ifPresent(transaction -> {
            // PRIMERO: Marcar la transacción como confirmada y persistir
            transaction.setConfirmed(true);
            transactionRepository.save(transaction);
            
            String userEmail = transaction.getUserEmail();

            if ("SUBSCRIPTION".equals(transaction.getType())) {
                User user = userRepository.findByEmail(userEmail);
                if (user != null) {
                    user.setToken(null);
                    user.setActive(true);
                    user.setSubscriptionType(transaction.getReferenceId());

                    java.time.LocalDate endDate = java.time.LocalDate.now();
                    if ("ANNUAL".equalsIgnoreCase(transaction.getReferenceId())) {
                        endDate = endDate.plusYears(1);
                    } else {
                        endDate = endDate.plusMonths(1);
                    }
                    user.setSubscriptionEndDate(endDate);

                    userRepository.save(user);
                }
            } else if ("SONG".equals(transaction.getType())) {
                // Add to Queue
                QueueItem item = new QueueItem();
                item.setBarEmail(userEmail);
                item.setSongId(transaction.getReferenceId());
                item.setTitle(transaction.getTitle());
                item.setArtist(transaction.getArtist());
                item.setAlbumArt(transaction.getAlbumArt());
                item.setUri(transaction.getUri());
                item.setRequestedBy(RequestedBy.CLIENT);
                item.setPaymentId(transactionId);
                queueService.addToQueue(item);

                // Add to History (VideoCache)
                VideoCache video = new VideoCache();
                video.setVideoId(transaction.getReferenceId());
                video.setRequestedBy(RequestedBy.CLIENT.name());
                video.setPaymentId(transactionId);
                video.setUserEmail(userEmail);
                video.setSearchKey("PAID_SONG_" + transaction.getReferenceId());

                videoCacheRepository.save(video);
            }
        });
    }
}