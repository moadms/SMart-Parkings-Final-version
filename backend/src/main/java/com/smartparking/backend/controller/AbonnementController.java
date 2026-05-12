package com.smartparking.backend.controller;

import com.smartparking.backend.dto.request.AbonnementRequest;
import com.smartparking.backend.dto.response.AbonnementResponse;
import com.smartparking.backend.service.impl.AbonnementService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import java.time.LocalDate;
import java.util.List;

@RestController
@RequestMapping("/api/abonnements")
@RequiredArgsConstructor
public class AbonnementController {

    private final AbonnementService abonnementService;

    @PostMapping
    public ResponseEntity<AbonnementResponse> create(@Valid @RequestBody AbonnementRequest request) {
        AbonnementResponse response = abonnementService.creer(request);
        return new ResponseEntity<>(response, HttpStatus.CREATED);
    }

    @PutMapping("/{id}/activer")
    public ResponseEntity<AbonnementResponse> activer(@PathVariable Long id) {
        return ResponseEntity.ok(abonnementService.activer(id));
    }

    @PutMapping("/{id}/suspendre")
    public ResponseEntity<AbonnementResponse> suspendre(@PathVariable Long id) {
        return ResponseEntity.ok(abonnementService.suspendre(id));
    }

    @PutMapping("/{id}/renouveler")
    public ResponseEntity<AbonnementResponse> renouveler(@PathVariable Long id,
                                                         @RequestParam LocalDate nouvelleDateFin) {
        return ResponseEntity.ok(abonnementService.renouveler(id, nouvelleDateFin));
    }

    @GetMapping("/conducteur/{conducteurId}")
    public ResponseEntity<List<AbonnementResponse>> getByConducteur(@PathVariable Long conducteurId) {
        return ResponseEntity.ok(abonnementService.listerParConducteur(conducteurId));
    }
}