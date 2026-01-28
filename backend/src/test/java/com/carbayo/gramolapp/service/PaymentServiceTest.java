package com.carbayo.gramolapp.service;

import com.carbayo.gramolapp.entity.Pricing;
import com.carbayo.gramolapp.entity.StripeTransaction;
import com.carbayo.gramolapp.entity.User;
import com.carbayo.gramolapp.entity.VideoCache;
import com.carbayo.gramolapp.repository.StripeTransactionRepository;
import com.carbayo.gramolapp.repository.UserRepository;
import com.carbayo.gramolapp.repository.VideoCacheRepository;
import com.stripe.model.PaymentIntent;
import com.stripe.param.PaymentIntentCreateParams;
import org.junit.jupiter.api.AfterEach;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.MockedStatic;
import org.mockito.MockitoAnnotations;
import org.springframework.test.util.ReflectionTestUtils;

import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

class PaymentServiceTest {

    @Mock
    private StripeTransactionRepository transactionRepository;

    @Mock
    private UserRepository userRepository;

    @Mock
    private PricingService pricingService;

    @Mock
    private VideoCacheRepository videoCacheRepository;
    
    @Mock
    private QueueService queueService;

    @InjectMocks
    private PaymentService paymentService;

    private MockedStatic<PaymentIntent> paymentIntentMockedStatic;

    @BeforeEach
    void setUp() {
        MockitoAnnotations.openMocks(this);
        // Inyectar API Key para evitar error en init() o validaciones
        ReflectionTestUtils.setField(paymentService, "stripeApiKey", "sk_test_123");

        // Mockear PaymentIntent.create estático
        paymentIntentMockedStatic = mockStatic(PaymentIntent.class);
    }

    @AfterEach
    void tearDown() {
        paymentIntentMockedStatic.close();
    }

    @Test
    void createSubscriptionPayment_ShouldCreatePayment_WhenValid() throws Exception {
        // Arrange
        String email = "test@bar.com";
        String token = "valid-token";
        String type = "ANNUAL";

        User user = new User();
        user.setEmail(email);
        when(userRepository.findByToken(token)).thenReturn(Optional.of(user));

        Pricing pricing = new Pricing();
        pricing.setAnnualSubscriptionPrice(100.0);
        when(pricingService.getPricing()).thenReturn(pricing);

        PaymentIntent paymentIntent = mock(PaymentIntent.class);
        when(paymentIntent.toJson()).thenReturn("{}");
        paymentIntentMockedStatic.when(() -> PaymentIntent.create(any(PaymentIntentCreateParams.class)))
                .thenReturn(paymentIntent);

        when(transactionRepository.save(any(StripeTransaction.class))).thenAnswer(i -> i.getArgument(0));

        // Act
        StripeTransaction result = paymentService.createSubscriptionPayment(email, token, type);

        // Assert
        assertNotNull(result);
        assertEquals(10000L, result.getAmount()); // 100.0 * 100
        assertEquals("SUBSCRIPTION", result.getType());
        assertEquals("ANNUAL", result.getReferenceId());
        verify(transactionRepository).save(any(StripeTransaction.class));
    }

    @Test
    void createSongPayment_ShouldCreatePayment() throws Exception {
        // Arrange
        String email = "client@bar.com";
        String videoId = "video123";
        String title = "Title";
        String artist = "Artist";
        String albumArt = "url";
        String uri = "spotify:track:123";

        Pricing pricing = new Pricing();
        pricing.setSongPrice(1.5);
        when(pricingService.getPricing()).thenReturn(pricing);

        PaymentIntent paymentIntent = mock(PaymentIntent.class);
        when(paymentIntent.toJson()).thenReturn("{}");
        paymentIntentMockedStatic.when(() -> PaymentIntent.create(any(PaymentIntentCreateParams.class)))
                .thenReturn(paymentIntent);

        when(transactionRepository.save(any(StripeTransaction.class))).thenAnswer(i -> i.getArgument(0));

        // Act
        StripeTransaction result = paymentService.createSongPayment(email, videoId, title, artist, albumArt, uri);

        // Assert
        assertNotNull(result);
        assertEquals(150L, result.getAmount()); // 1.5 * 100
        assertEquals("SONG", result.getType());
        assertEquals(videoId, result.getReferenceId());
        assertEquals(title, result.getTitle());
        assertEquals(uri, result.getUri());
    }

    @Test
    void confirmPayment_ShouldActivateUser_WhenSubscription() {
        // Arrange
        String transactionId = "tx_123";
        String email = "test@bar.com";

        StripeTransaction transaction = new StripeTransaction();
        transaction.setId(transactionId);
        transaction.setUserEmail(email);
        transaction.setType("SUBSCRIPTION");
        transaction.setReferenceId("MONTHLY");

        when(transactionRepository.findById(transactionId)).thenReturn(Optional.of(transaction));

        User user = new User();
        user.setEmail(email);
        user.setActive(false);
        when(userRepository.findByEmail(email)).thenReturn(user);

        // Act
        paymentService.confirmPayment(transactionId);

        // Assert
        assertTrue(user.isActive());
        assertEquals("MONTHLY", user.getSubscriptionType());
        assertNotNull(user.getSubscriptionEndDate());
        verify(userRepository).save(user);
    }

    @Test
    void confirmPayment_ShouldSaveVideoCache_WhenSong() {
        // Arrange
        String transactionId = "tx_456";
        String email = "client@bar.com";
        String videoId = "vid_789";

        StripeTransaction transaction = new StripeTransaction();
        transaction.setId(transactionId);
        transaction.setUserEmail(email);
        transaction.setType("SONG");
        transaction.setReferenceId(videoId);
        transaction.setTitle("Title");
        transaction.setArtist("Artist");
        transaction.setAlbumArt("Art");

        when(transactionRepository.findById(transactionId)).thenReturn(Optional.of(transaction));

        // Act
        paymentService.confirmPayment(transactionId);

        // Assert
        verify(videoCacheRepository).save(any(VideoCache.class));
        verify(queueService).addToQueue(any(com.carbayo.gramolapp.entity.QueueItem.class));
    }
}
