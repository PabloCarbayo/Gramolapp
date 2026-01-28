package com.carbayo.gramolapp.service;

import com.carbayo.gramolapp.entity.QueueItem;
import com.carbayo.gramolapp.entity.QueueItemStatus;
import com.carbayo.gramolapp.entity.RequestedBy;
import com.carbayo.gramolapp.repository.QueueRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.mockito.Mock;
import org.mockito.MockitoAnnotations;

import java.time.LocalDateTime;
import java.util.Arrays;
import java.util.List;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.Mockito.*;

class QueueServiceTest {

    @Mock
    private QueueRepository queueRepository;

    private QueueService queueService;

    @BeforeEach
    void setUp() {
        MockitoAnnotations.openMocks(this);
        queueService = new QueueService(queueRepository);
    }

    @Test
    void getQueue_ShouldReturnSortedItems() {
        QueueItem item1 = createQueueItem(QueueItemStatus.PENDING, 0);
        QueueItem item2 = createQueueItem(QueueItemStatus.PLAYING, 0);

        when(queueRepository.findByBarEmailAndStatusNot(anyString(), eq(QueueItemStatus.PLAYED)))
                .thenReturn(Arrays.asList(item1, item2));

        List<QueueItem> result = queueService.getQueue("bar@test.com");

        assertEquals(2, result.size());
        assertEquals(QueueItemStatus.PLAYING, result.get(0).getStatus());
    }

    @Test
    void addToQueue_ShouldSetPriorityForClient() {
        QueueItem item = new QueueItem();
        item.setRequestedBy(RequestedBy.CLIENT);

        when(queueRepository.save(any(QueueItem.class))).thenReturn(item);

        queueService.addToQueue(item);

        assertEquals(10, item.getPriority());
        verify(queueRepository).save(item);
    }

    @Test
    void addToQueue_ShouldSetPriorityForBar() {
        QueueItem item = new QueueItem();
        item.setRequestedBy(RequestedBy.BAR);

        when(queueRepository.save(any(QueueItem.class))).thenReturn(item);

        queueService.addToQueue(item);

        assertEquals(0, item.getPriority());
        verify(queueRepository).save(item);
    }

    private QueueItem createQueueItem(QueueItemStatus status, int priority) {
        QueueItem item = new QueueItem();
        item.setStatus(status);
        item.setPriority(priority);
        item.setCreatedAt(LocalDateTime.now());
        return item;
    }
}
