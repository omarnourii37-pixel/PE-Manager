package com.khidmati.api.repository;

import com.khidmati.api.entity.NotificationStatus;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.Optional;

public interface NotificationStatusRepository extends JpaRepository<NotificationStatus, Long> {
    Optional<NotificationStatus> findByNotificationIdAndUserEmail(Long notificationId, String userEmail);
}
