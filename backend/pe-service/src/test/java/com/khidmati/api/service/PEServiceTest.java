package com.khidmati.api.service;

import com.khidmati.api.entity.AuditLog;
import com.khidmati.api.entity.Notification;
import com.khidmati.api.entity.PE;
import com.khidmati.api.repository.AuditLogRepository;
import com.khidmati.api.repository.NotificationRepository;
import com.khidmati.api.repository.PERepository;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
public class PEServiceTest {

    @Mock
    private PERepository peRepository;

    @Mock
    private NotificationRepository notificationRepository;

    @Mock
    private AuditLogRepository auditLogRepository;

    @InjectMocks
    private PEService peService;

    @Test
    public void testCreatePE() {
        PE pe = new PE();
        pe.setNomPrenom("Test User");
        
        PE savedPE = new PE();
        savedPE.setId(1L);
        savedPE.setNomPrenom("Test User");
        savedPE.setStatut("INSCRIPTION");

        when(peRepository.save(any(PE.class))).thenReturn(savedPE);

        PE result = peService.createPE(pe);

        assertNotNull(result);
        assertEquals(1L, result.getId());
        assertEquals("INSCRIPTION", result.getStatut());
        
        verify(peRepository, times(1)).save(any(PE.class));
        verify(notificationRepository, times(1)).save(any(Notification.class));
        verify(auditLogRepository, times(1)).save(any(AuditLog.class));
    }
}
