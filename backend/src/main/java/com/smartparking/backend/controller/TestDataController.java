package com.smartparking.backend.controller;

import com.smartparking.backend.dto.request.ParkingRequest;
import com.smartparking.backend.dto.request.RegisterRequest;
import com.smartparking.backend.dto.response.ParkingResponse;
import com.smartparking.backend.dto.response.UtilisateurResponse;
import com.smartparking.backend.service.impl.TestService;
import jakarta.validation.Valid;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import java.util.List;

@RestController
@RequestMapping("/api/test-data")
public class TestDataController {

    @Autowired
    private TestService testService;

    @PostMapping("/conducteur")
    public ResponseEntity<UtilisateurResponse> creerConducteur(
            @Valid @RequestBody RegisterRequest request) {
        return ResponseEntity.ok(testService.creerConducteur(request));
    }

    @PostMapping("/admin-parking")
    public ResponseEntity<UtilisateurResponse> creerAdminParking(
            @Valid @RequestBody RegisterRequest request) {
        return ResponseEntity.ok(testService.creerAdminParking(request));
    }

    @PostMapping("/parking")
    public ResponseEntity<ParkingResponse> creerParking(
            @Valid @RequestBody ParkingRequest request) {
        return ResponseEntity.ok(testService.creerParking(request));
    }

    @GetMapping("/utilisateurs")
    public ResponseEntity<List<UtilisateurResponse>> getAllUtilisateurs() {
        return ResponseEntity.ok(testService.getAllUtilisateurs());
    }

    @GetMapping("/parkings")
    public ResponseEntity<List<ParkingResponse>> getAllParkings() {
        return ResponseEntity.ok(testService.getAllParkings());
    }

    @GetMapping("/email-existe/{email}")
    public ResponseEntity<Boolean> emailExiste(@PathVariable String email) {
        return ResponseEntity.ok(testService.emailExiste(email));
    }
}