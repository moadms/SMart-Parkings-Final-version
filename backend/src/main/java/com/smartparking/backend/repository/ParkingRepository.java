package com.smartparking.backend.repository;

import com.smartparking.backend.entities.Parking;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;
import java.util.List;
import java.util.Optional;

@Repository
public interface ParkingRepository extends JpaRepository<Parking, Long> {

    @Query("SELECT p FROM Parking p WHERE p.adminParking.id = :adminId")
    List<Parking> findByAdminId(@Param("adminId") Long adminId);

    @Query("SELECT p FROM Parking p WHERE p.nbPlacesDisponibles > 0")
    List<Parking> findParkingsDisponibles();

    @Query("SELECT p FROM Parking p WHERE LOWER(p.nom) LIKE LOWER(CONCAT('%', :nom, '%'))")
    List<Parking> findByNomContaining(@Param("nom") String nom);

    @Query("SELECT p FROM Parking p WHERE LOWER(p.adresse) LIKE LOWER(CONCAT('%', :adresse, '%'))")
    List<Parking> findByAdresseContaining(@Param("adresse") String adresse);

    Optional<Parking> findByPlanId(Long planId);

}