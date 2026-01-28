package com.carbayo.gramolapp.controller;

import com.carbayo.gramolapp.entity.StripeTransaction;
import com.carbayo.gramolapp.service.PaymentService;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.WebMvcTest;
import org.springframework.test.context.bean.override.mockito.MockitoBean;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.MockMvc;

import static org.mockito.ArgumentMatchers.anyString;
import static org.mockito.Mockito.doNothing;
import static org.mockito.Mockito.when;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@WebMvcTest(PaymentController.class)
class PaymentControllerTest {

    @Autowired
    private MockMvc mockMvc;

    @MockitoBean
    private PaymentService paymentService;

    @Test
    void prepaySubscription_ShouldReturnTransaction() throws Exception {
        StripeTransaction transaction = new StripeTransaction();
        transaction.setId("tx_123");
        transaction.setAmount(1000L);

        when(paymentService.createSubscriptionPayment(anyString(), anyString(), anyString())).thenReturn(transaction);

        mockMvc.perform(get("/payments/prepay-subscription")
                .param("email", "test@bar.com")
                .param("token", "token123")
                .param("type", "ANNUAL")
                .contentType(MediaType.APPLICATION_JSON))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.id").value("tx_123"));
    }

    @Test
    void prepaySong_ShouldReturnTransaction() throws Exception {
        StripeTransaction transaction = new StripeTransaction();
        transaction.setId("tx_456");
        transaction.setAmount(100L);

        when(paymentService.createSongPayment(anyString(), anyString(), anyString(), anyString(), anyString(), anyString())).thenReturn(transaction);

        mockMvc.perform(get("/payments/prepay-song")
                .param("email", "client@bar.com")
                .param("videoId", "vid123")
                .param("title", "Title")
                .param("artist", "Artist")
                .param("albumArt", "Url")
                .param("uri", "spotify:track:123")
                .contentType(MediaType.APPLICATION_JSON))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.id").value("tx_456"));
    }

    @Test
    void confirm_ShouldCallService() throws Exception {
        doNothing().when(paymentService).confirmPayment(anyString());

        mockMvc.perform(post("/payments/confirm")
                .content("tx_123")
                .contentType(MediaType.APPLICATION_JSON))
                .andExpect(status().isOk());
    }
}
