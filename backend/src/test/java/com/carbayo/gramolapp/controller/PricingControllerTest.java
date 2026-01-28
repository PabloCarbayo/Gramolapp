package com.carbayo.gramolapp.controller;

import com.carbayo.gramolapp.entity.Pricing;
import com.carbayo.gramolapp.service.PricingService;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.WebMvcTest;
import org.springframework.test.context.bean.override.mockito.MockitoBean;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.MockMvc;

import static org.mockito.Mockito.when;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@WebMvcTest(PricingController.class)
class PricingControllerTest {

    @Autowired
    private MockMvc mockMvc;

    @MockitoBean
    private PricingService pricingService;

    @Test
    void getPricing_ShouldReturnPricing() throws Exception {
        Pricing pricing = new Pricing();
        pricing.setAnnualSubscriptionPrice(100.0);
        pricing.setMonthlySubscriptionPrice(12.0);
        pricing.setSongPrice(1.0);

        when(pricingService.getPricing()).thenReturn(pricing);

        mockMvc.perform(get("/api/prices")
                .contentType(MediaType.APPLICATION_JSON))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.annualSubscriptionPrice").value(100.0))
                .andExpect(jsonPath("$.monthlySubscriptionPrice").value(12.0))
                .andExpect(jsonPath("$.songPrice").value(1.0));
    }
}
