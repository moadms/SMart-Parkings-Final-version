package com.smartparking.backend.repository;

import com.smartparking.backend.entities.Image;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface ImageRepository extends JpaRepository<Image, Long> {

    List<Image> findByParkingId(Long parkingId);

    boolean existsByParkingId(Long parkingId);

    void deleteByParkingId(Long parkingId);
}
