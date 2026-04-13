package com.khidmati.api.repository;

import com.khidmati.api.entity.Notification;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface NotificationRepository extends JpaRepository<Notification, Long> {
    List<Notification> findByTargetRoleOrderByDateDesc(String targetRole);
    List<Notification> findTop5ByTargetRoleOrderByDateDesc(String targetRole);
}
