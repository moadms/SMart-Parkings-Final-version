// service/interfaces/PlanService.java
package com.smartparking.backend.service.interfaces;

import com.smartparking.backend.dto.request.PlanRequest;
import com.smartparking.backend.dto.response.PlanResponse;

import java.util.List;

public interface IPlanService {
    PlanResponse create(PlanRequest request);
    PlanResponse getById(Long id);
    PlanResponse getByParkingId(Long parkingId);
    List<PlanResponse> getAll();
    PlanResponse update(Long id, PlanRequest request);
    void delete(Long id);
}
