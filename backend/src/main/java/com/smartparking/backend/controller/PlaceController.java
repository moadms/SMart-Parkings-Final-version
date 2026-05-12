package com.smartparking.backend.controller;

import com.smartparking.backend.dto.request.PlaceRequest;
import com.smartparking.backend.dto.request.PlaceBatchRequest;
import com.smartparking.backend.dto.response.PlaceResponse;
import com.smartparking.backend.service.impl.PlaceService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import java.util.List;

@RestController
@RequestMapping("/api/places")
@RequiredArgsConstructor
public class PlaceController {

    private final PlaceService placeService;

    @PostMapping
    public ResponseEntity<PlaceResponse> create(@Valid @RequestBody PlaceRequest request) {
        PlaceResponse response = placeService.creer(request);
        return new ResponseEntity<>(response, HttpStatus.CREATED);
    }

    @PutMapping("/batch")
    public ResponseEntity<List<PlaceResponse>> updateBatch(@RequestBody PlaceBatchRequest request) {
        return ResponseEntity.ok(placeService.enregistrerBatch(request));
    }

    @GetMapping("/parking/{parkingId}")
    public ResponseEntity<List<PlaceResponse>> getByParking(@PathVariable Long parkingId) {
        return ResponseEntity.ok(placeService.listerParParking(parkingId));
    }

    @GetMapping("/parking/{parkingId}/libres")
    public ResponseEntity<List<PlaceResponse>> getPlacesLibres(@PathVariable Long parkingId) {
        return ResponseEntity.ok(placeService.listerPlacesLibres(parkingId));
    }

    @GetMapping("/{id}")
    public ResponseEntity<PlaceResponse> getById(@PathVariable Long id) {
        return ResponseEntity.ok(placeService.trouverParId(id));
    }

    @PatchMapping("/{id}/statut")
    public ResponseEntity<PlaceResponse> updateStatut(@PathVariable Long id,
                                                      @RequestParam String statut) {
        return ResponseEntity.ok(placeService.modifierStatut(id, statut));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> delete(@PathVariable Long id) {
        placeService.supprimer(id);
        return ResponseEntity.noContent().build();
    }
}
