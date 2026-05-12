package com.smartparking.backend.repository;

import com.smartparking.backend.entities.Paiement;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;
import java.util.List;
import java.util.Optional;

@Repository
public interface PaiementRepository extends JpaRepository<Paiement, Long> {

    @Query("SELECT p FROM Paiement p WHERE p.reservation.id = :reservationId")
    Optional<Paiement> findByReservationId(@Param("reservationId") Long reservationId);

    @Query("SELECT p FROM Paiement p WHERE p.statut = :statut")
    List<Paiement> findByStatut(@Param("statut") String statut);

    @Query("SELECT p FROM Paiement p WHERE p.methodePaiement = :methode")
    List<Paiement> findByMethode(@Param("methode") String methode);

    @Query("""
        SELECT SUM(p.montant) FROM Paiement p
        WHERE p.reservation.place.parking.id = :parkingId
        AND p.statut = 'VALIDE'
        """)
    Double getTotalRevenuParking(@Param("parkingId") Long parkingId);
}