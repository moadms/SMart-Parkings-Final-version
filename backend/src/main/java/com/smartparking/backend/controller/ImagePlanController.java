// controller/ImagePlanController.java
package com.smartparking.backend.controller;

import com.smartparking.backend.dto.request.ImagePlanRequest;
import com.smartparking.backend.dto.response.ImagePlanResponse;
import com.smartparking.backend.service.interfaces.IImagePlanService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/images-plan")
@RequiredArgsConstructor
public class ImagePlanController {

    private final IImagePlanService imagePlanService;

    @PostMapping(consumes = org.springframework.http.MediaType.MULTIPART_FORM_DATA_VALUE)
    public ResponseEntity<ImagePlanResponse> create(@ModelAttribute ImagePlanRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED).body(imagePlanService.create(request));
    }

    @GetMapping("/{id}")
    public ResponseEntity<ImagePlanResponse> getById(@PathVariable Long id) {
        return ResponseEntity.ok(imagePlanService.getById(id));
    }

    @GetMapping("/plan/{planId}")
    public ResponseEntity<List<ImagePlanResponse>> getByPlanId(@PathVariable Long planId) {
        return ResponseEntity.ok(imagePlanService.getByPlanId(planId));
    }

    @GetMapping("/plan/{planId}/etage/{etage}")
    public ResponseEntity<List<ImagePlanResponse>> getByPlanIdAndEtage(@PathVariable Long planId,
                                                                       @PathVariable Integer etage) {
        return ResponseEntity.ok(imagePlanService.getByPlanIdAndEtage(planId, etage));
    }

    @PutMapping(value = "/{id}", consumes = org.springframework.http.MediaType.MULTIPART_FORM_DATA_VALUE)
    public ResponseEntity<ImagePlanResponse> update(@PathVariable Long id,
                                                    @ModelAttribute ImagePlanRequest request) {
        return ResponseEntity.ok(imagePlanService.update(id, request));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> delete(@PathVariable Long id) {
        imagePlanService.delete(id);
        return ResponseEntity.noContent().build();
    }
}