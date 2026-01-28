package com.carbayo.gramolapp.controller;

import com.carbayo.gramolapp.entity.User;
import com.carbayo.gramolapp.service.AuthService;
import com.carbayo.gramolapp.service.JwtService;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.WebMvcTest;
import org.springframework.test.context.bean.override.mockito.MockitoBean;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.MockMvc;

import static org.mockito.ArgumentMatchers.anyString;
import static org.mockito.Mockito.when;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@WebMvcTest(AuthController.class)
class AuthControllerTest {

    @Autowired
    private MockMvc mockMvc;

    @MockitoBean
    private AuthService authService;

    @MockitoBean
    private JwtService jwtService;

    @Test
    void login_ShouldReturnToken_WhenCredentialsAreCorrect() throws Exception {
        User user = new User();
        user.setEmail("test@bar.com");
        user.setBarName("Test Bar");
        user.setClientId("client123");

        when(authService.login(anyString(), anyString())).thenReturn(user);
        when(jwtService.generateToken(anyString())).thenReturn("fake-jwt-token");

        String jsonBody = "{\"email\":\"test@bar.com\", \"password\":\"password\"}";

        mockMvc.perform(post("/api/auth/login")
                .contentType(MediaType.APPLICATION_JSON)
                .content(jsonBody))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.token").value("fake-jwt-token"))
                .andExpect(jsonPath("$.email").value("test@bar.com"));
    }

    @Test
    void login_ShouldReturnUnauthorized_WhenLoginFails() throws Exception {
        when(authService.login(anyString(), anyString())).thenThrow(new Exception("Bad credentials"));

        String jsonBody = "{\"email\":\"test@bar.com\", \"password\":\"wrong\"}";

        mockMvc.perform(post("/api/auth/login")
                .contentType(MediaType.APPLICATION_JSON)
                .content(jsonBody))
                .andExpect(status().isUnauthorized())
                .andExpect(jsonPath("$.error").value("Bad credentials"));
    }
}
