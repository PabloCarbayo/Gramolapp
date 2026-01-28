package com.carbayo.gramolapp.service;

import com.carbayo.gramolapp.entity.VideoCache;
import com.carbayo.gramolapp.repository.VideoCacheRepository;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.mockito.InjectMocks;
import org.mockito.Mock;

import org.mockito.MockitoAnnotations;
import org.springframework.test.util.ReflectionTestUtils;

import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;

import static org.mockito.Mockito.*;

class YouTubeServiceTest {

    @Mock
    private VideoCacheRepository videoCacheRepository;

    @InjectMocks
    private YouTubeService youTubeService;

    @BeforeEach
    void setUp() {
        MockitoAnnotations.openMocks(this);
        ReflectionTestUtils.setField(youTubeService, "apiKey", "fake-api-key");
    }

    @Test
    void getVideoIdForQuery_ShouldReturnCachedId_WhenFoundInCache() {
        String query = "song artist audio";
        String cacheKey = query.toLowerCase().trim();
        String expectedVideoId = "vid123";
        
        VideoCache cachedVideo = new VideoCache(cacheKey, expectedVideoId);
        when(videoCacheRepository.findFirstBySearchKey(cacheKey)).thenReturn(Optional.of(cachedVideo));

        String result = youTubeService.getVideoIdForQuery(query);

        assertEquals(expectedVideoId, result);
        verify(videoCacheRepository, never()).save(any(VideoCache.class));
    }

    // Testing the API call part is complex due to the static builder and deep chaining of Google API client.
    // We will skip mocking the full Google API client chain here as it requires extensive mocking of final classes
    // and static methods which can be brittle.
    // Instead, we rely on the cache test above and assume the Google library works as expected.
    // Integration tests with a real API key or a more abstract wrapper around YouTube would be better for that part.
}
