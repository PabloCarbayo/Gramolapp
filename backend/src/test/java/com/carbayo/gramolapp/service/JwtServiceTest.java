package com.carbayo.gramolapp.service;


import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.test.util.ReflectionTestUtils;



import static org.junit.jupiter.api.Assertions.*;

class JwtServiceTest {

    private JwtService jwtService;
    private String secretKey = "mysecretkeymustbelongenoughforhs256security";

    @BeforeEach
    void setUp() {
        jwtService = new JwtService();
        ReflectionTestUtils.setField(jwtService, "secretKeyString", secretKey);
        jwtService.init();
    }

    @Test
    void generateToken_ShouldGenerateValidToken() {
        String email = "test@example.com";
        String token = jwtService.generateToken(email);

        assertNotNull(token);
        assertTrue(jwtService.isTokenValid(token, email));
    }

    @Test
    void extractEmail_ShouldReturnCorrectEmail() {
        String email = "test@example.com";
        String token = jwtService.generateToken(email);

        String extractedEmail = jwtService.extractEmail(token);

        assertEquals(email, extractedEmail);
    }

    @Test
    void isTokenValid_ShouldReturnFalse_WhenEmailDoesNotMatch() {
        String email = "test@example.com";
        String token = jwtService.generateToken(email);

        assertFalse(jwtService.isTokenValid(token, "other@example.com"));
    }
}
