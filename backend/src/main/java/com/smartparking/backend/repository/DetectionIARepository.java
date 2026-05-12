package com.smartparking.backend.repository;

import com.smartparking.backend.entities.DetectionIA;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;

@Repository
public interface DetectionIARepository extends JpaRepository<DetectionIA, Long> {

    @Query("SELECT d FROM DetectionIA d WHERE d.place.id = :placeId")
    Optional<DetectionIA> findByPlaceId(@Param("placeId") Long placeId);

    @Query("SELECT d FROM DetectionIA d WHERE d.place.id = :placeId ORDER BY d.dateDetection DESC")
    List<DetectionIA> findByPlaceIdOrderByDate(@Param("placeId") Long placeId);

    @Query("SELECT d FROM DetectionIA d WHERE d.parking.id = :parkingId ORDER BY d.dateDetection DESC")
    List<DetectionIA> findByParkingIdOrderByDate(@Param("parkingId") Long parkingId);

    @Query("""
        SELECT d FROM DetectionIA d
        WHERE d.place.id = :placeId
        ORDER BY d.dateDetection DESC
        LIMIT 1
        """)
    Optional<DetectionIA> findDerniereDetectionParPlace(@Param("placeId") Long placeId);

    @Query("""
        SELECT d FROM DetectionIA d
        WHERE d.parking.id = :parkingId
        AND d.dateDetection BETWEEN :debut AND :fin
        ORDER BY d.dateDetection DESC
        """)
    List<DetectionIA> findByParkingIdAndPeriode(
            @Param("parkingId") Long parkingId,
            @Param("debut") LocalDateTime debut,
            @Param("fin") LocalDateTime fin
    );

    @Query("""
        SELECT COUNT(d) FROM DetectionIA d
        WHERE d.parking.id = :parkingId
        AND d.etat = 1
        AND d.dateDetection = (
            SELECT MAX(d2.dateDetection) FROM DetectionIA d2
            WHERE d2.place.id = d.place.id
        )
        """)
    long countPlacesOccupeesParParking(@Param("parkingId") Long parkingId);
}