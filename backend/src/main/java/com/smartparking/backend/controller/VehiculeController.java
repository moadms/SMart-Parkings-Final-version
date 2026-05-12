package com.smartparking.backend.controller;

import com.smartparking.backend.dto.request.VehiculeRequest;
import com.smartparking.backend.dto.response.VehiculeResponse;
import com.smartparking.backend.service.impl.VehiculeService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import java.util.List;

@RestController
@RequestMapping("/api/vehicules")
@RequiredArgsConstructor
public class VehiculeController {

    private final VehiculeService vehiculeService;

    @PostMapping
    public ResponseEntity<VehiculeResponse> ajouter(@Valid @RequestBody VehiculeRequest request) {
        VehiculeResponse response = vehiculeService.ajouter(request);
        return new ResponseEntity<>(response, HttpStatus.CREATED);
    }

    @GetMapping("/conducteur/{conducteurId}")
    public ResponseEntity<List<VehiculeResponse>> getByConducteur(@PathVariable Long conducteurId) {
        return ResponseEntity.ok(vehiculeService.listerParConducteur(conducteurId));
    }

    @GetMapping("/{id}")
    public ResponseEntity<VehiculeResponse> getById(@PathVariable Long id) {
        return ResponseEntity.ok(vehiculeService.trouverParId(id));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> supprimer(@PathVariable Long id) {
        vehiculeService.supprimer(id);
        return ResponseEntity.noContent().build();
    }
}