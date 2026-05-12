package com.smartparking.backend.repository;

import com.smartparking.backend.entities.AdminParking;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;
import java.util.List;
import java.util.Optional;

@Repository
public interface AdminParkingRepository extends JpaRepository<AdminParking, Long> {

    @Query("SELECT a FROM AdminParking a WHERE a.active = true")
    List<AdminParking> findAllActifs();

    @Query("SELECT a FROM AdminParking a WHERE a.active = false")
    List<AdminParking> findAllInactifs();

    @Query("SELECT a FROM AdminParking a WHERE a.email = :email")
    Optional<AdminParking> findByEmail(@Param("email") String email);
}