package com.carbayo.gramolapp.controller;

import com.carbayo.gramolapp.entity.QueueItem;
import com.carbayo.gramolapp.service.QueueService;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.MockitoAnnotations;
import org.springframework.http.ResponseEntity;

import java.util.Arrays;
import java.util.List;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

class QueueControllerTest {

    @Mock
    private QueueService queueService;

    @InjectMocks
    private QueueController queueController;

    @BeforeEach
    void setUp() {
        MockitoAnnotations.openMocks(this);
    }

    @Test
    void getQueue_ShouldReturnList() {
        when(queueService.getQueue("bar@test.com")).thenReturn(Arrays.asList(new QueueItem()));

        ResponseEntity<List<QueueItem>> response = queueController.getQueue("bar@test.com");

        assertEquals(200, response.getStatusCode().value());
        assertNotNull(response.getBody());
        assertEquals(1, response.getBody().size());
    }

    @Test
    void addToQueue_ShouldReturnItem() {
        QueueItem item = new QueueItem();
        when(queueService.addToQueue(any(QueueItem.class))).thenReturn(item);

        ResponseEntity<QueueItem> response = queueController.addToQueue(item);

        assertEquals(200, response.getStatusCode().value());
        assertEquals(item, response.getBody());
    }
    
    @Test
    void updateStatus_ShouldCallService() {
        doNothing().when(queueService).updateStatus(anyLong(), anyString());
        
        ResponseEntity<Void> response = queueController.updateStatus(1L, "PLAYING");
        
        assertEquals(200, response.getStatusCode().value());
        verify(queueService).updateStatus(1L, "PLAYING");
    }
}
