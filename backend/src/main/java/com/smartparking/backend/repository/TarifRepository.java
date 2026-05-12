package com.smartparking.backend.repository;

import com.smartparking.backend.entities.Tarif;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;
import java.util.List;

@Repository
public interface TarifRepository extends JpaRepository<Tarif, Long> {

    @Query("SELECT t FROM Tarif t WHERE t.parking.id = :parkingId")
    List<Tarif> findByParkingId(@Param("parkingId") Long parkingId);

    @Query("""
        SELECT t FROM Tarif t
        WHERE t.parking.id = :parkingId
        AND t.typeVehicule = :typeVehicule
        """)
    List<Tarif> findByParkingIdAndTypeVehicule(
            @Param("parkingId") Long parkingId,
            @Param("typeVehicule") String typeVehicule
    );
}