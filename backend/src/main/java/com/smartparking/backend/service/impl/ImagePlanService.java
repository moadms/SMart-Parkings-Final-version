// service/impl/ImagePlanServiceImpl.java
package com.smartparking.backend.service.impl;

import com.smartparking.backend.dto.request.ImagePlanRequest;
import com.smartparking.backend.dto.response.ImagePlanResponse;
import com.smartparking.backend.entities.ImagePlan;
import com.smartparking.backend.entities.Plan;
import com.smartparking.backend.exception.ResourceNotFoundException;
import com.smartparking.backend.repository.ImagePlanRepository;
import com.smartparking.backend.repository.PlanRepository;
import com.smartparking.backend.service.interfaces.IFileStorageService;
import com.smartparking.backend.service.interfaces.IImagePlanService;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.time.LocalDate;
import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class ImagePlanService implements IImagePlanService {

    private final ImagePlanRepository imagePlanRepository;
    private final PlanRepository planRepository;
    private final FileStorageService fileStorageService;

    @Override
    public ImagePlanResponse create(ImagePlanRequest request) {
        Plan plan = planRepository.findById(request.getPlanId())
                .orElseThrow(() -> new ResourceNotFoundException("Plan non trouvé avec id: " + request.getPlanId()));

        // Uploader le fichier
        String imageUrl = fileStorageService.uploadImage(request.getFile(), "plans");

        ImagePlan imagePlan = new ImagePlan();
        imagePlan.setUrl(imageUrl);
        imagePlan.setDescription(request.getDescription());
        imagePlan.setEtage(request.getEtage());
        imagePlan.setDateAjout(LocalDate.now());
        imagePlan.setPlan(plan);

        return toResponse(imagePlanRepository.save(imagePlan));
    }

    @Override
    public ImagePlanResponse getById(Long id) {
        ImagePlan imagePlan = imagePlanRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("ImagePlan non trouvée avec id: " + id));
        return toResponse(imagePlan);
    }

    @Override
    public List<ImagePlanResponse> getByPlanId(Long planId) {
        return imagePlanRepository.findByPlanId(planId)
                .stream().map(this::toResponse).collect(Collectors.toList());
    }

    @Override
    public List<ImagePlanResponse> getByPlanIdAndEtage(Long planId, Integer etage) {
        return imagePlanRepository.findByPlanIdAndEtage(planId, etage)
                .stream().map(this::toResponse).collect(Collectors.toList());
    }

    @Override
    public ImagePlanResponse update(Long id, ImagePlanRequest request) {
        ImagePlan imagePlan = imagePlanRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("ImagePlan non trouvée avec id: " + id));

        // Si un nouveau fichier est fourni
        if (request.getFile() != null && !request.getFile().isEmpty()) {
            // Supprimer l'ancienne image
            fileStorageService.deleteImage(imagePlan.getUrl());
            // Uploader la nouvelle
            String newImageUrl = fileStorageService.uploadImage(request.getFile(), "plans");
            imagePlan.setUrl(newImageUrl);
        }

        imagePlan.setDescription(request.getDescription());
        imagePlan.setEtage(request.getEtage());

        return toResponse(imagePlanRepository.save(imagePlan));
    }

    @Override
    public void delete(Long id) {
        ImagePlan imagePlan = imagePlanRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("ImagePlan non trouvée avec id: " + id));

        // Supprimer le fichier physique
        fileStorageService.deleteImage(imagePlan.getUrl());
        // Supprimer l'enregistrement DB
        imagePlanRepository.deleteById(id);
    }

    private ImagePlanResponse toResponse(ImagePlan imagePlan) {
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
        if (imagePlan.getPlan() != null) {
            response.setPlanId(imagePlan.getPlan().getId());
        }
        return response;
    }
}
