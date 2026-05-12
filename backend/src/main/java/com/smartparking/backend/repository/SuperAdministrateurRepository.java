package com.smartparking.backend.repository;

import com.smartparking.backend.entities.SuperAdministrateur;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.Optional;

@Repository
public interface SuperAdministrateurRepository extends JpaRepository<SuperAdministrateur, Long> {
    Optional<SuperAdministrateur> findByEmail(String email);
}