package com.smartparking.backend.service.interfaces;

import com.smartparking.backend.dto.request.ImagePlanRequest;
import com.smartparking.backend.dto.response.ImagePlanResponse;

import java.util.List;

public interface IImagePlanService {
    ImagePlanResponse create(ImagePlanRequest request);
    ImagePlanResponse getById(Long id);
    List<ImagePlanResponse> getByPlanId(Long planId);
    List<ImagePlanResponse> getByPlanIdAndEtage(Long planId, Integer etage);
    ImagePlanResponse update(Long id, ImagePlanRequest request);
    void delete(Long id);
}