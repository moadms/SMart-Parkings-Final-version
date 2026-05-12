package com.smartparking.backend.controller;

import com.smartparking.backend.dto.request.ParkingRequest;
import com.smartparking.backend.dto.response.ParkingResponse;
import com.smartparking.backend.service.impl.ParkingService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import java.util.List;

@RestController
@RequestMapping("/api/parkings")
@RequiredArgsConstructor
public class ParkingController {

    private final ParkingService parkingService;  // ← Le service retourne déjà des DTOs

    @PostMapping
    public ResponseEntity<ParkingResponse> create(@Valid @RequestBody ParkingRequest request) {
        ParkingResponse response = parkingService.creer(request);
        return new ResponseEntity<>(response, HttpStatus.CREATED);
    }

    @GetMapping
    public ResponseEntity<List<ParkingResponse>> getAll() {
        return ResponseEntity.ok(parkingService.listerTous());
    }

    @GetMapping("/{id}")
    public ResponseEntity<ParkingResponse> getById(@PathVariable Long id) {
        return ResponseEntity.ok(parkingService.trouverParId(id));
    }

    @GetMapping("/disponibles")
    public ResponseEntity<List<ParkingResponse>> getDisponibles() {
        return ResponseEntity.ok(parkingService.listerDisponibles());
    }

    @GetMapping("/search")
    public ResponseEntity<List<ParkingResponse>> search(@RequestParam String nom) {
        return ResponseEntity.ok(parkingService.rechercherParNom(nom));
    }

    @PutMapping("/{id}")
    public ResponseEntity<ParkingResponse> update(@PathVariable Long id,
                                                  @Valid @RequestBody ParkingRequest request) {
        return ResponseEntity.ok(parkingService.modifier(id, request));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> delete(@PathVariable Long id) {
        parkingService.supprimer(id);
        return ResponseEntity.noContent().build();
    }

    @GetMapping("/mes-parkings")
    public ResponseEntity<List<ParkingResponse>> getMesParkings(@RequestParam Long adminId) {
        return ResponseEntity.ok(parkingService.listerParAdmin(adminId));
    }
}