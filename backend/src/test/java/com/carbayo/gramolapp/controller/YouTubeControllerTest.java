package com.carbayo.gramolapp.controller;

import com.carbayo.gramolapp.service.YouTubeService;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.WebMvcTest;
import org.springframework.test.context.bean.override.mockito.MockitoBean;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.web.server.ResponseStatusException;

import static org.mockito.ArgumentMatchers.anyString;
import static org.mockito.Mockito.when;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@WebMvcTest(YouTubeController.class)
class YouTubeControllerTest {

    @Autowired
    private MockMvc mockMvc;

    @MockitoBean
    private YouTubeService youTubeService;

    @Test
    void getVideoId_ShouldReturnVideoId_WhenFound() throws Exception {
        when(youTubeService.getVideoIdForQuery(anyString())).thenReturn("vid123");

        mockMvc.perform(get("/api/youtube/video")
                .param("query", "song name")
                .contentType(MediaType.APPLICATION_JSON))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.videoId").value("vid123"));
    }

    @Test
    void getVideoId_ShouldReturnNotFound_WhenNotFound() throws Exception {
        when(youTubeService.getVideoIdForQuery(anyString())).thenReturn(null);

        mockMvc.perform(get("/api/youtube/video")
                .param("query", "unknown song")
                .contentType(MediaType.APPLICATION_JSON))
                .andExpect(status().isNotFound());
    }

    @Test
    void getVideoId_ShouldReturnTooManyRequests_WhenQuotaExceeded() throws Exception {
        when(youTubeService.getVideoIdForQuery(anyString()))
                .thenThrow(new ResponseStatusException(HttpStatus.TOO_MANY_REQUESTS, "QUOTA_EXCEEDED"));

        mockMvc.perform(get("/api/youtube/video")
                .param("query", "song")
                .contentType(MediaType.APPLICATION_JSON))
                .andExpect(status().isTooManyRequests())
                .andExpect(jsonPath("$.error").value("QUOTA_EXCEEDED"));
    }
}
