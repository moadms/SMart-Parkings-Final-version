package com.smartparking.backend.repository;

import com.smartparking.backend.entities.Reservation;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;
import java.time.LocalDateTime;
import java.util.List;

@Repository
public interface ReservationRepository extends JpaRepository<Reservation, Long> {

    @Query("SELECT r FROM Reservation r WHERE r.conducteur.id = :conducteurId")
    List<Reservation> findByConducteurId(@Param("conducteurId") Long conducteurId);

    @Query("SELECT r FROM Reservation r WHERE r.place.id = :placeId")
    List<Reservation> findByPlaceId(@Param("placeId") Long placeId);

    @Query("SELECT r FROM Reservation r WHERE r.statut = :statut")
    List<Reservation> findByStatut(@Param("statut") String statut);

    @Query("SELECT r FROM Reservation r WHERE r.place.parking.id = :parkingId")
    List<Reservation> findByParkingId(@Param("parkingId") Long parkingId);

    @Query("""
        SELECT r FROM Reservation r
        WHERE r.place.id = :placeId
        AND r.statut = 'CONFIRMEE'
        AND r.dateDebut < :dateFin
        AND r.dateFin > :dateDebut
        """)
    List<Reservation> findConflits(
            @Param("placeId") Long placeId,
            @Param("dateDebut") LocalDateTime dateDebut,
            @Param("dateFin") LocalDateTime dateFin
    );

    @Query("""
        SELECT r FROM Reservation r
        WHERE r.conducteur.id = :conducteurId
        ORDER BY r.dateDebut DESC
        """)
    List<Reservation> findHistoriqueConducteur(@Param("conducteurId") Long conducteurId);

    @Query("""
        SELECT COUNT(r) > 0 FROM Reservation r
        WHERE r.place.id = :placeId
        AND (r.statut = 'CONFIRMEE' OR r.statut = 'EN_ATTENTE')
        AND r.dateFin >= CURRENT_TIMESTAMP
        """)
    boolean hasActiveOrFutureReservation(@Param("placeId") Long placeId);

    @Query("""
        SELECT r FROM Reservation r
        WHERE r.place.id = :placeId
        AND r.statut IN ('CONFIRMEE', 'EN_ATTENTE')
        AND r.dateDebut <= :moment
        AND r.dateFin >= :moment
        """)
    List<Reservation> findReservationsActivesPlace(
            @Param("placeId") Long placeId,
            @Param("moment") LocalDateTime moment
    );

    @Query("""
        SELECT COUNT(p.id) FROM Place p
        WHERE p.parking.id = :parkingId
        AND p.id NOT IN (
            SELECT r.place.id FROM Reservation r
            WHERE r.place.parking.id = :parkingId
            AND r.statut IN ('CONFIRMEE', 'EN_ATTENTE')
            AND r.dateDebut <= :moment
            AND r.dateFin >= :moment
        )
        """)
    Long countPlacesLibres(
            @Param("parkingId") Long parkingId,
            @Param("moment") LocalDateTime moment
    );
}