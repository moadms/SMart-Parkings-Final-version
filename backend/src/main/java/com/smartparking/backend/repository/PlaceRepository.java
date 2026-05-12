package com.smartparking.backend.repository;

import com.smartparking.backend.entities.Place;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;
import java.util.List;

@Repository
public interface PlaceRepository extends JpaRepository<Place, Long> {

    @Query("SELECT p FROM Place p WHERE p.parking.id = :parkingId")
    List<Place> findByParkingId(@Param("parkingId") Long parkingId);

    @Query("SELECT p FROM Place p WHERE p.parking.id = :parkingId AND p.statut = :statut")
    List<Place> findByParkingIdAndStatut(
            @Param("parkingId") Long parkingId,
            @Param("statut") String statut
    );

    @Query("SELECT p FROM Place p WHERE p.parking.id = :parkingId AND p.type = :type")
    List<Place> findByParkingIdAndType(
            @Param("parkingId") Long parkingId,
            @Param("type") String type
    );

    @Query("SELECT COUNT(p) FROM Place p WHERE p.parking.id = :parkingId AND p.statut = :statut")
    long countByParkingIdAndStatut(
            @Param("parkingId") Long parkingId,
            @Param("statut") String statut
    );

    @Query("SELECT p FROM Place p WHERE p.parking.id = :parkingId AND p.statut = 'LIBRE'")
    List<Place> findPlacesLibres(@Param("parkingId") Long parkingId);

    @Query("SELECT COUNT(p) FROM Place p WHERE p.parking.id = :parkingId AND p.statut = 'LIBRE'")
    long countPlacesLibres(@Param("parkingId") Long parkingId);
}