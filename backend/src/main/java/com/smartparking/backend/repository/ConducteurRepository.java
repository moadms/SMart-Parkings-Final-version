package com.smartparking.backend.repository;

import com.smartparking.backend.entities.Conducteur;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;
import java.util.Optional;

@Repository
public interface ConducteurRepository extends JpaRepository<Conducteur, Long> {

    @Query("SELECT c FROM Conducteur c WHERE c.numPermis = :numPermis")
    Optional<Conducteur> findByNumPermis(@Param("numPermis") String numPermis);

    @Query("SELECT c FROM Conducteur c WHERE c.email = :email")
    Optional<Conducteur> findByEmail(@Param("email") String email);
}