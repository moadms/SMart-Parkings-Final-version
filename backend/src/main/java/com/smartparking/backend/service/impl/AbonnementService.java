package com.smartparking.backend.service.impl;

import com.smartparking.backend.dto.request.AbonnementRequest;
import com.smartparking.backend.dto.response.AbonnementResponse;
import com.smartparking.backend.entities.Abonnement;
import com.smartparking.backend.entities.Parking;
import com.smartparking.backend.entities.Vehicule;
import com.smartparking.backend.repository.*;
import com.smartparking.backend.service.interfaces.IAbonnementService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import java.time.LocalDate;
import java.util.List;
import java.util.stream.Collectors;

import org.springframework.transaction.annotation.Transactional;

@Service
public class AbonnementService implements IAbonnementService {

    @Autowired
    private AbonnementRepository abonnementRepository;

    @Autowired
    private VehiculeRepository vehiculeRepository;

    @Autowired
    private ParkingRepository parkingRepository;

    // ─── Créer ────────────────────────────────────────────
    @Override
    @Transactional
    public AbonnementResponse creer(AbonnementRequest request) {
        Vehicule vehicule = vehiculeRepository.findById(request.getVehiculeId())
                .orElseThrow(() -> new RuntimeException("Véhicule non trouvé"));

        Parking parking = parkingRepository.findById(request.getParkingId())
                .orElseThrow(() -> new RuntimeException("Parking non trouvé"));

        Abonnement abonnement = new Abonnement();
        abonnement.setDateDebut(request.getDateDebut());
        abonnement.setDateFin(request.getDateFin());
        abonnement.setType(request.getType());
        abonnement.setPrix(request.getPrix());
        abonnement.setStatut("ACTIF");
        abonnement.setVehicule(vehicule);
        abonnement.setParking(parking);

        return toResponse(abonnementRepository.save(abonnement));
    }

    // ─── Activer ──────────────────────────────────────────
    @Override
    @Transactional
    public AbonnementResponse activer(Long id) {
        Abonnement abonnement = abonnementRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Abonnement non trouvé"));
        abonnement.setStatut("ACTIF");
        return toResponse(abonnementRepository.save(abonnement));
    }

    // ─── Suspendre ────────────────────────────────────────
    @Override
    @Transactional
    public AbonnementResponse suspendre(Long id) {
        Abonnement abonnement = abonnementRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Abonnement non trouvé"));
        abonnement.setStatut("SUSPENDU");
        return toResponse(abonnementRepository.save(abonnement));
    }

    // ─── Renouveler ───────────────────────────────────────
    @Override
    @Transactional
    public AbonnementResponse renouveler(Long id, LocalDate nouvelleDateFin) {
        Abonnement abonnement = abonnementRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Abonnement non trouvé"));
        abonnement.setDateFin(nouvelleDateFin);
        abonnement.setStatut("ACTIF");
        return toResponse(abonnementRepository.save(abonnement));
    }

    // ─── Lister par conducteur ────────────────────────────
    @Override
    public List<AbonnementResponse> listerParConducteur(Long conducteurId) {
        return abonnementRepository.findByConducteurId(conducteurId)
                .stream()
                .map(this::toResponse)
                .collect(Collectors.toList());
    }

    // ─── Mapper ───────────────────────────────────────────
    private AbonnementResponse toResponse(Abonnement a) {
        AbonnementResponse response = new AbonnementResponse();
        response.setId(a.getId());
        response.setDateDebut(a.getDateDebut());
        response.setDateFin(a.getDateFin());
        response.setType(a.getType());
        response.setPrix(a.getPrix());
        response.setStatut(a.getStatut());
        if (a.getVehicule() != null) {
            response.setVehiculeId(a.getVehicule().getId());
            response.setVehiculeMatricule(a.getVehicule().getMatricule());
        }
        if (a.getParking() != null) {
            response.setParkingId(a.getParking().getId());
            response.setParkingNom(a.getParking().getNom());
        }
        return response;
    }
}