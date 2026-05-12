// service/impl/PlanServiceImpl.java
package com.smartparking.backend.service.impl;

import com.smartparking.backend.dto.request.PlanRequest;
import com.smartparking.backend.dto.response.ImagePlanResponse;
import com.smartparking.backend.dto.response.PlanResponse;
import com.smartparking.backend.entities.ImagePlan;
import com.smartparking.backend.entities.Parking;
import com.smartparking.backend.entities.Plan;
import com.smartparking.backend.exception.ResourceNotFoundException;
import com.smartparking.backend.repository.ParkingRepository;
import com.smartparking.backend.repository.PlanRepository;
import com.smartparking.backend.service.interfaces.IPlanService;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.util.Collections;
import java.util.List;
import java.util.stream.Collectors;

import org.springframework.transaction.annotation.Transactional;

@Service
@RequiredArgsConstructor
public class PlanService implements IPlanService {

    private final PlanRepository planRepository;
    private final ParkingRepository parkingRepository;

    @Override
    @Transactional
    public PlanResponse create(PlanRequest request) {
        Parking parking = parkingRepository.findById(request.getParkingId())
                .orElseThrow(() -> new ResourceNotFoundException("Parking non trouvé avec id: " + request.getParkingId()));

        Plan plan = new Plan();
        plan.setLongueur(request.getLongueur());
        plan.setLargeur(request.getLargeur());
        plan.setNbEntrees(request.getNbEntrees());
        plan.setNbEtage(request.getNbEtage());

        Plan savedPlan = planRepository.save(plan);

        // Lier le plan au parking
        parking.setPlan(savedPlan);
        parkingRepository.save(parking);

        return toResponse(savedPlan, parking);
    }

    @Override
    public PlanResponse getById(Long id) {
        Plan plan = planRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Plan non trouvé avec id: " + id));

        Parking parking = parkingRepository.findByPlanId(id).orElse(null);
        return toResponse(plan, parking);
    }

    @Override
    public PlanResponse getByParkingId(Long parkingId) {
        Parking parking = parkingRepository.findById(parkingId)
                .orElseThrow(() -> new ResourceNotFoundException("Parking non trouvé avec id: " + parkingId));

        if (parking.getPlan() == null)
            throw new ResourceNotFoundException("Aucun plan trouvé pour le parking id: " + parkingId);

        return toResponse(parking.getPlan(), parking);
    }

    @Override
    public List<PlanResponse> getAll() {
        return planRepository.findAll().stream()
                .map(plan -> {
                    Parking parking = parkingRepository.findByPlanId(plan.getId()).orElse(null);
                    return toResponse(plan, parking);
                })
                .collect(Collectors.toList());
    }

    @Override
    @Transactional
    public PlanResponse update(Long id, PlanRequest request) {
        Plan plan = planRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Plan non trouvé avec id: " + id));

        plan.setLongueur(request.getLongueur());
        plan.setLargeur(request.getLargeur());
        plan.setNbEntrees(request.getNbEntrees());
        plan.setNbEtage(request.getNbEtage());

        Parking parking = parkingRepository.findByPlanId(id).orElse(null);
        return toResponse(planRepository.save(plan), parking);
    }

    @Override
    @Transactional
    public void delete(Long id) {
        Plan plan = planRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Plan non trouvé avec id: " + id));

        // Détacher le plan du parking avant suppression
        parkingRepository.findByPlanId(id).ifPresent(parking -> {
            parking.setPlan(null);
            parkingRepository.save(parking);
        });

        planRepository.delete(plan);
    }

    // ─── Mappers ───────────────────────────────────────────

    private ImagePlanResponse toImagePlanResponse(ImagePlan imagePlan) {
        ImagePlanResponse response = new ImagePlanResponse();
        response.setId(imagePlan.getId());
        response.setUrl(imagePlan.getUrl());
        response.setDescription(imagePlan.getDescription());
        response.setEtage(imagePlan.getEtage());
        response.setDateAjout(imagePlan.getDateAjout());
        response.setEstImageEtage(imagePlan.getEtage() != null);
        if (imagePlan.getDescription() != null) {
            String desc = imagePlan.getDescription();
            response.setDescriptionCourte(desc.length() > 50 ? desc.substring(0, 50) + "..." : desc);
        }
        response.setPlanId(imagePlan.getPlan() != null ? imagePlan.getPlan().getId() : null);
        return response;
    }

    private PlanResponse toResponse(Plan plan, Parking parking) {
        PlanResponse response = new PlanResponse();
        response.setId(plan.getId());
        response.setLongueur(plan.getLongueur());
        response.setLargeur(plan.getLargeur());
        response.setNbEntrees(plan.getNbEntrees());
        response.setNbEtage(plan.getNbEtage());

        if (parking != null) {
            response.setParkingId(parking.getId());
            response.setParkingNom(parking.getNom());
        }

        List<ImagePlanResponse> images = plan.getImagesPlan() != null
                ? plan.getImagesPlan().stream().map(this::toImagePlanResponse).collect(Collectors.toList())
                : Collections.emptyList();
        response.setImagesPlan(images);

        return response;
    }
}
