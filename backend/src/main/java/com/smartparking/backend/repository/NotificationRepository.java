package com.smartparking.backend.repository;

import com.smartparking.backend.entities.Notification;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;
import java.util.List;

@Repository
public interface NotificationRepository extends JpaRepository<Notification, Long> {

    @Query("SELECT n FROM Notification n WHERE n.destinataire.id = :userId")
    List<Notification> findByDestinataireId(@Param("userId") Long userId);

    @Query("""
        SELECT n FROM Notification n
        WHERE n.destinataire.id = :userId
        AND n.lue = false
        """)
    List<Notification> findNonLues(@Param("userId") Long userId);

    @Query("""
        SELECT COUNT(n) FROM Notification n
        WHERE n.destinataire.id = :userId
        AND n.lue = false
        """)
    long countNonLues(@Param("userId") Long userId);
}