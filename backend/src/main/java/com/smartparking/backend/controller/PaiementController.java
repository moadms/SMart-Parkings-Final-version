package com.smartparking.backend.controller;

import com.smartparking.backend.dto.request.PaiementRequest;
import com.smartparking.backend.dto.response.PaiementResponse;
import com.smartparking.backend.service.impl.PaiementService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import java.util.List;

@RestController
@RequestMapping("/api/paiements")
@RequiredArgsConstructor
public class PaiementController {

    private final PaiementService paiementService;

    @PostMapping
    public ResponseEntity<PaiementResponse> effectuer(@Valid @RequestBody PaiementRequest request) {
        PaiementResponse response = paiementService.effectuer(request);
        return new ResponseEntity<>(response, HttpStatus.CREATED);
    }

    @PutMapping("/{id}/valider")
    public ResponseEntity<PaiementResponse> valider(@PathVariable Long id) {
        return ResponseEntity.ok(paiementService.valider(id));
    }

    @GetMapping("/statut/{statut}")
    public ResponseEntity<List<PaiementResponse>> getByStatut(@PathVariable String statut) {
        return ResponseEntity.ok(paiementService.listerParStatut(statut));
    }

    @GetMapping("/revenu/parking/{parkingId}")
    public ResponseEntity<Double> getRevenuParking(@PathVariable Long parkingId) {
        return ResponseEntity.ok(paiementService.revenuParking(parkingId));
    }
}
