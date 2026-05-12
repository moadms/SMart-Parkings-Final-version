// repository/ImagePlanRepository.java
package com.smartparking.backend.repository;

import com.smartparking.backend.entities.ImagePlan;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface ImagePlanRepository extends JpaRepository<ImagePlan, Long> {

    List<ImagePlan> findByPlanId(Long planId);

    List<ImagePlan> findByPlanIdAndEtage(Long planId, Integer etage);

    List<ImagePlan> findByPlanIdAndEtageIsNotNull(Long planId);

    boolean existsByPlanIdAndEtage(Long planId, Integer etage);

    void deleteByPlanId(Long planId);
}
