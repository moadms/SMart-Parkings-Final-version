package com.smartparking.backend.repository;

import com.smartparking.backend.entities.Vehicule;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;
import java.util.List;
import java.util.Optional;

@Repository
public interface VehiculeRepository extends JpaRepository<Vehicule, Long> {

    @Query("SELECT v FROM Vehicule v WHERE v.conducteur.id = :conducteurId")
    List<Vehicule> findByConducteurId(@Param("conducteurId") Long conducteurId);

    @Query("SELECT v FROM Vehicule v WHERE v.matricule = :matricule")
    Optional<Vehicule> findByMatricule(@Param("matricule") String matricule);

    @Query("SELECT COUNT(v) > 0 FROM Vehicule v WHERE v.matricule = :matricule")
    boolean existsByMatricule(@Param("matricule") String matricule);
}