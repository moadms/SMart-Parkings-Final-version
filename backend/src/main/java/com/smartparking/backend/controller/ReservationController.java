package com.smartparking.backend.controller;

import com.smartparking.backend.dto.request.ReservationRequest;
import com.smartparking.backend.dto.response.ReservationResponse;
import com.smartparking.backend.service.impl.ReservationService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import java.util.List;

@RestController
@RequestMapping("/api/reservations")
@RequiredArgsConstructor
public class ReservationController {

    private final ReservationService reservationService;

    @PostMapping
    public ResponseEntity<ReservationResponse> create(@Valid @RequestBody ReservationRequest request) {
        ReservationResponse response = reservationService.creer(request);
        return new ResponseEntity<>(response, HttpStatus.CREATED);
    }

    @PutMapping("/{id}/confirmer")
    public ResponseEntity<ReservationResponse> confirmer(@PathVariable Long id) {
        return ResponseEntity.ok(reservationService.confirmer(id));
    }

    @PutMapping("/{id}/annuler")
    public ResponseEntity<ReservationResponse> annuler(@PathVariable Long id) {
        return ResponseEntity.ok(reservationService.annuler(id));
    }

    @GetMapping("/conducteur/{conducteurId}")
    public ResponseEntity<List<ReservationResponse>> getHistoriqueConducteur(@PathVariable Long conducteurId) {
        return ResponseEntity.ok(reservationService.historiqueConducteur(conducteurId));
    }

    @GetMapping("/parking/{parkingId}")
    public ResponseEntity<List<ReservationResponse>> getByParking(@PathVariable Long parkingId) {
        return ResponseEntity.ok(reservationService.listerParParking(parkingId));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> delete(@PathVariable Long id) {
        reservationService.supprimer(id);
        return ResponseEntity.noContent().build();
    }
}
