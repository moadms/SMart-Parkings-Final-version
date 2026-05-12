// repository/PlanRepository.java
package com.smartparking.backend.repository;

import com.smartparking.backend.entities.Plan;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.Optional;

@Repository
public interface PlanRepository extends JpaRepository<Plan, Long> {

    Optional<Plan> findByParkingId(Long parkingId);

    boolean existsByParkingId(Long parkingId);
}
