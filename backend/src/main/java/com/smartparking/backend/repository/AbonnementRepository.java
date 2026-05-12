package com.smartparking.backend.repository;

import com.smartparking.backend.entities.Abonnement;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;
import java.time.LocalDate;
import java.util.List;

@Repository
public interface AbonnementRepository extends JpaRepository<Abonnement, Long> {

    @Query("SELECT a FROM Abonnement a WHERE a.vehicule.id = :vehiculeId")
    List<Abonnement> findByVehiculeId(@Param("vehiculeId") Long vehiculeId);

    @Query("SELECT a FROM Abonnement a WHERE a.statut = :statut")
    List<Abonnement> findByStatut(@Param("statut") String statut);

    @Query("""
        SELECT a FROM Abonnement a
        WHERE a.dateFin < :today
        AND a.statut = 'ACTIF'
        """)
    List<Abonnement> findAbonnementsExpires(@Param("today") LocalDate today);

    @Query("""
        SELECT a FROM Abonnement a
        WHERE a.vehicule.conducteur.id = :conducteurId
        ORDER BY a.dateDebut DESC
        """)
    List<Abonnement> findByConducteurId(@Param("conducteurId") Long conducteurId);
}