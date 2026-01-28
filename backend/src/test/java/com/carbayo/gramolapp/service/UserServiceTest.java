package com.carbayo.gramolapp.service;

import com.carbayo.gramolapp.entity.User;
import com.carbayo.gramolapp.repository.UserRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.MockitoAnnotations;

import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.anyString;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.Mockito.*;

class UserServiceTest {

    @Mock
    private UserRepository userRepository;

    @Mock
    private EmailService mailService;

    @InjectMocks
    private UserService userService;

    @BeforeEach
    void setUp() {
        MockitoAnnotations.openMocks(this);
    }

    @Test
    void register_ShouldSaveUserAndSendEmail() throws Exception {
        String bar = "My Bar";
        String email = "bar@test.com";
        String pwd = "password";
        String clientId = "client123";
        String clientSecret = "secret123";
        String signature = "data:image/png;base64,testSignature";

        userService.register(bar, email, pwd, clientId, clientSecret, signature);

        verify(userRepository, times(1)).save(any(User.class));
        verify(mailService, times(1)).sendEmail(eq(email), anyString(), anyString());
    }

    @Test
    void confirmUser_ShouldActivateUser_WhenTokenIsValid() {
        String email = "bar@test.com";
        String token = "valid-token";
        User user = new User();
        user.setEmail(email);
        user.setToken(token);

        when(userRepository.findByToken(token)).thenReturn(Optional.of(user));

        boolean result = userService.confirmUser(email, token);

        assertTrue(result);
        assertNull(user.getToken());
        verify(userRepository, times(1)).save(user);
    }

    @Test
    void confirmUser_ShouldReturnFalse_WhenTokenIsInvalid() {
        when(userRepository.findByToken("invalid")).thenReturn(Optional.empty());

        boolean result = userService.confirmUser("email", "invalid");

        assertFalse(result);
    }

    @Test
    void getActiveBars_ShouldReturnActiveUsers() {
        User user = new User();
        user.setActive(true);
        when(userRepository.findByActiveTrue()).thenReturn(java.util.Arrays.asList(user));

        java.util.List<User> result = userService.getActiveBars();

        assertEquals(1, result.size());
        assertTrue(result.get(0).isActive());
    }
}
