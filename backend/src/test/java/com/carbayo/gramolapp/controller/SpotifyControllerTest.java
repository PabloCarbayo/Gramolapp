package com.carbayo.gramolapp.controller;

import com.carbayo.gramolapp.service.SpotifyService;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.WebMvcTest;
import org.springframework.test.context.bean.override.mockito.MockitoBean;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.MockMvc;

import java.util.Map;

import static org.mockito.ArgumentMatchers.anyString;
import static org.mockito.Mockito.when;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@WebMvcTest(SpotifyController.class)
class SpotifyControllerTest {

    @Autowired
    private MockMvc mockMvc;

    @MockitoBean
    private SpotifyService spotifyService;

    @Test
    void getToken_ShouldReturnToken_WhenSuccess() throws Exception {
        Map<String, Object> mockResponse = Map.of("access_token", "xyz", "expires_in", 3600);
        when(spotifyService.exchangeCodeForToken(anyString(), anyString(), anyString())).thenReturn(mockResponse);

        String jsonBody = "{\"email\":\"test@bar.com\", \"code\":\"code123\", \"redirectUri\":\"http://cb\"}";

        mockMvc.perform(post("/api/spotify/token")
                .contentType(MediaType.APPLICATION_JSON)
                .content(jsonBody))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.access_token").value("xyz"));
    }

    @Test
    void refreshToken_ShouldReturnNewToken_WhenSuccess() throws Exception {
        Map<String, Object> mockResponse = Map.of("access_token", "new_xyz");
        when(spotifyService.refreshToken(anyString(), anyString())).thenReturn(mockResponse);

        String jsonBody = "{\"email\":\"test@bar.com\", \"refreshToken\":\"refresh123\"}";

        mockMvc.perform(post("/api/spotify/refresh")
                .contentType(MediaType.APPLICATION_JSON)
                .content(jsonBody))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.access_token").value("new_xyz"));
    }
}
