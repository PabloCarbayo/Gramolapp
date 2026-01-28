package com.carbayo.gramolapp.service;

import com.carbayo.gramolapp.entity.Pricing;
import com.carbayo.gramolapp.repository.PricingRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.MockitoAnnotations;

import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

class PricingServiceTest {

    @Mock
    private PricingRepository pricingRepository;

    @InjectMocks
    private PricingService pricingService;

    @BeforeEach
    void setUp() {
        MockitoAnnotations.openMocks(this);
    }

    @Test
    void init_ShouldInitializePricing_WhenRepositoryIsEmpty() {
        when(pricingRepository.count()).thenReturn(0L);

        pricingService.init();

        verify(pricingRepository, times(1)).save(any(Pricing.class));
    }

    @Test
    void init_ShouldNotInitializePricing_WhenRepositoryIsNotEmpty() {
        when(pricingRepository.count()).thenReturn(1L);

        pricingService.init();

        verify(pricingRepository, never()).save(any(Pricing.class));
    }

    @Test
    void getPricing_ShouldReturnExistingPricing() {
        Pricing existingPricing = new Pricing();
        existingPricing.setAnnualSubscriptionPrice(99.9);
        when(pricingRepository.findById(1L)).thenReturn(Optional.of(existingPricing));

        Pricing result = pricingService.getPricing();

        assertEquals(99.9, result.getAnnualSubscriptionPrice());
    }

    @Test
    void getPricing_ShouldCreateAndReturnPricing_WhenNotFound() {
        when(pricingRepository.findById(1L)).thenReturn(Optional.empty());
        when(pricingRepository.save(any(Pricing.class))).thenAnswer(invocation -> invocation.getArgument(0));

        Pricing result = pricingService.getPricing();

        assertNotNull(result);
        assertEquals(100.0, result.getAnnualSubscriptionPrice()); // Default value
        verify(pricingRepository, times(1)).save(any(Pricing.class));
    }
}
