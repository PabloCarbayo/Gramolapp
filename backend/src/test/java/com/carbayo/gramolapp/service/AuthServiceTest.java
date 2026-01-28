package com.carbayo.gramolapp.service;

import com.carbayo.gramolapp.entity.User;
import com.carbayo.gramolapp.repository.UserRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.MockitoAnnotations;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;


import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.anyString;
import static org.mockito.Mockito.*;

class AuthServiceTest {

    @Mock
    private UserRepository userRepository;

    @Mock
    private EmailService mailService;

    @InjectMocks
    private AuthService authService;

    private BCryptPasswordEncoder passwordEncoder = new BCryptPasswordEncoder();

    @BeforeEach
    void setUp() {
        MockitoAnnotations.openMocks(this);
    }

    @Test
    void login_ShouldReturnUser_WhenCredentialsAreCorrect() throws Exception {
        String email = "test@bar.com";
        String password = "password";
        String encodedPassword = passwordEncoder.encode(password);

        User user = new User();
        user.setEmail(email);
        user.setPwd(encodedPassword);
        user.setActive(true);

        when(userRepository.findByEmail(email)).thenReturn(user);

        User result = authService.login(email, password);

        assertNotNull(result);
        assertEquals(email, result.getEmail());
    }

    @Test
    void login_ShouldThrowException_WhenUserNotFound() {
        when(userRepository.findByEmail(anyString())).thenReturn(null);

        Exception exception = assertThrows(Exception.class, () -> {
            authService.login("unknown@bar.com", "password");
        });

        assertEquals("Usuario no encontrado", exception.getMessage());
    }

    @Test
    void login_ShouldThrowException_WhenPasswordIsIncorrect() {
        String email = "test@bar.com";
        String password = "password";
        String encodedPassword = passwordEncoder.encode("otherpassword");

        User user = new User();
        user.setEmail(email);
        user.setPwd(encodedPassword);
        user.setActive(true);

        when(userRepository.findByEmail(email)).thenReturn(user);

        Exception exception = assertThrows(Exception.class, () -> {
            authService.login(email, password);
        });

        assertEquals("Contraseña incorrecta", exception.getMessage());
    }

    @Test
    void login_ShouldThrowExceptionAndResendEmail_WhenUserNotActive() throws Exception {
        String email = "test@bar.com";
        User user = new User();
        user.setEmail(email);
        user.setActive(false);
        user.setToken("token123");
        user.setBarName("Test Bar");

        when(userRepository.findByEmail(email)).thenReturn(user);

        Exception exception = assertThrows(Exception.class, () -> {
            authService.login(email, "password");
        });

        assertTrue(exception.getMessage().contains("Cuenta no activada"));
        verify(mailService, times(1)).sendEmail(eq(email), anyString(), anyString());
    }
}
