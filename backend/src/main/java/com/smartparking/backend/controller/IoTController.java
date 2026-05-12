package com.smartparking.backend.controller;

import com.smartparking.backend.dto.request.DetectionRequest;
import com.smartparking.backend.dto.response.DetectionResponse;
import com.smartparking.backend.entities.DetectionIA;
import com.smartparking.backend.service.impl.DetectionIAService;
import jakarta.validation.Valid;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import java.util.List;

@RestController
@RequestMapping("/api/iot")
public class IoTController {

    @Autowired
    private DetectionIAService detectionService;

    // ─── Recevoir données du Raspberry Pi ─────────────────
    @PostMapping("/detection")
    public ResponseEntity<DetectionResponse> recevoirDetection(
            @Valid @RequestBody DetectionRequest request) {
        return ResponseEntity.ok(detectionService.traiterDetections(request));
    }

    // ─── Historique d'un parking ──────────────────────────
    @GetMapping("/historique/parking/{parkingId}")
    public ResponseEntity<List<DetectionIA>> historiqueParking(
            @PathVariable Long parkingId) {
        return ResponseEntity.ok(detectionService.historiqueParking(parkingId));
    }

    // ─── Dernière détection d'une place ───────────────────
    @GetMapping("/detection/place/{placeId}")
    public ResponseEntity<DetectionIA> derniereDetection(
            @PathVariable Long placeId) {
        return ResponseEntity.ok(detectionService.derniereDetection(placeId));
    }
}