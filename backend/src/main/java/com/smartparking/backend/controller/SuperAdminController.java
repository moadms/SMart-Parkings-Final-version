package com.smartparking.backend.controller;



import com.smartparking.backend.service.interfaces.ISuperAdminService;

import lombok.RequiredArgsConstructor;

import org.springframework.http.ResponseEntity;

import org.springframework.web.bind.annotation.*;



import java.util.List;

import java.util.Map;



@RestController

@RequestMapping("/api/super-admin")

@RequiredArgsConstructor

public class SuperAdminController {



    private final ISuperAdminService superAdminService;



    @DeleteMapping("/administrateurs/{id}")

    public ResponseEntity<Void> supprimerAdministrateur(@PathVariable Long id) {

        superAdminService.supprimerAdministrateur(id);

        return ResponseEntity.noContent().build();

    }



    @DeleteMapping("/admin-parkings/{id}")

    public ResponseEntity<Void> supprimerAdminParking(@PathVariable Long id) {

        superAdminService.supprimerAdminParking(id);

        return ResponseEntity.noContent().build();

    }



    @GetMapping("/rapport")

    public ResponseEntity<String> genererRapport() {

        return ResponseEntity.ok(superAdminService.genererRapport());

    }



    @GetMapping("/stats")

    public ResponseEntity<List<Map<String, Object>>> consulterStateGlobales() {

        return ResponseEntity.ok(superAdminService.consulterStateGlobales());

    }



    @PostMapping("/admin-parkings")

    public ResponseEntity<com.smartparking.backend.dto.response.UtilisateurResponse> creerAdminParking(@jakarta.validation.Valid @RequestBody com.smartparking.backend.dto.request.AdminParkingRequest request) {

        com.smartparking.backend.dto.response.UtilisateurResponse response = superAdminService.creerAdminParking(request);

        return new ResponseEntity<>(response, org.springframework.http.HttpStatus.CREATED);

    }



    @GetMapping("/admin-parkings")

    public ResponseEntity<List<com.smartparking.backend.dto.response.UtilisateurResponse>> listerAdminParkings() {

        return ResponseEntity.ok(superAdminService.listerAdminParkings());

    }



    @PutMapping("/admin-parkings/{id}")

    public ResponseEntity<com.smartparking.backend.dto.response.UtilisateurResponse> modifierAdminParking(
            @PathVariable Long id,
            @jakarta.validation.Valid @RequestBody com.smartparking.backend.dto.request.AdminParkingRequest request) {

        com.smartparking.backend.dto.response.UtilisateurResponse response = superAdminService.modifierAdminParking(id, request);

        return ResponseEntity.ok(response);

    }

}

