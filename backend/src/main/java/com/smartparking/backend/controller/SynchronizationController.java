package com.smartparking.backend.controller;

import com.smartparking.backend.dto.request.DetectionRequest;
import com.smartparking.backend.dto.request.ReservationRequest;
import com.smartparking.backend.service.impl.SynchronizationService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.HashMap;
import java.util.Map;

/**
 * Controller pour la synchronisation entre frontend, backend et Raspberry Pi
 */
@RestController
@RequestMapping("/api/synchronisation")
public class SynchronizationController {

    @Autowired
    private SynchronizationService synchronizationService;

    /**
     * Vérifie la synchronisation avant une réservation
     */
    @PostMapping("/reservation/verifier")
    public ResponseEntity<Map<String, Object>> verifierSynchronisationReservation(
            @RequestBody ReservationRequest request) {
        Map<String, Object> response = new HashMap<>();
        
        try {
            boolean peutReserver = synchronizationService.synchroniserReservation(request);
            
            response.put("success", true);
            response.put("peutReserver", peutReserver);
            response.put("message", peutReserver ? 
                "Place disponible et synchronisée" : 
                "Conflit détecté, réservation impossible");
                
            return ResponseEntity.ok(response);
            
        } catch (Exception e) {
            response.put("success", false);
            response.put("message", "Erreur: " + e.getMessage());
            return ResponseEntity.badRequest().body(response);
        }
    }

    /**
     * Synchronise les détections IoT avec les réservations
     */
    @PostMapping("/iot/synchroniser")
    public ResponseEntity<Map<String, Object>> synchroniserDetectionIoT(
            @RequestBody DetectionRequest request) {
        Map<String, Object> response = new HashMap<>();
        
        try {
            synchronizationService.synchroniserDetectionIoT(request);
            
            response.put("success", true);
            response.put("message", "Synchronisation IoT effectuée");
            response.put("parkingId", request.getParkingId());
            response.put("nombreDetections", request.getDetections().size());
                
            return ResponseEntity.ok(response);
            
        } catch (Exception e) {
            response.put("success", false);
            response.put("message", "Erreur: " + e.getMessage());
            return ResponseEntity.badRequest().body(response);
        }
    }

    /**
     * Vérifie l'état de synchronisation d'un parking
     */
    @GetMapping("/parking/{parkingId}/etat")
    public ResponseEntity<Map<String, Object>> verifierEtatSynchronisation(
            @PathVariable Long parkingId) {
        Map<String, Object> response = new HashMap<>();
        
        try {
            boolean synchronise = synchronizationService.verifierSynchronisationParking(parkingId);
            
            response.put("success", true);
            response.put("parkingId", parkingId);
            response.put("synchronise", synchronise);
            response.put("message", synchronise ? 
                "Parking synchronisé" : 
                "Désynchronisation détectée");
                
            return ResponseEntity.ok(response);
            
        } catch (Exception e) {
            response.put("success", false);
            response.put("message", "Erreur: " + e.getMessage());
            return ResponseEntity.badRequest().body(response);
        }
    }

    /**
     * Force la synchronisation complète d'un parking
     */
    @PostMapping("/parking/{parkingId}/forcer")
    public ResponseEntity<Map<String, Object>> forcerSynchronisationParking(
            @PathVariable Long parkingId) {
        Map<String, Object> response = new HashMap<>();
        
        try {
            synchronizationService.forcerSynchronisationParking(parkingId);
            
            response.put("success", true);
            response.put("parkingId", parkingId);
            response.put("message", "Synchronisation forcée effectuée");
                
            return ResponseEntity.ok(response);
            
        } catch (Exception e) {
            response.put("success", false);
            response.put("message", "Erreur: " + e.getMessage());
            return ResponseEntity.badRequest().body(response);
        }
    }
}
