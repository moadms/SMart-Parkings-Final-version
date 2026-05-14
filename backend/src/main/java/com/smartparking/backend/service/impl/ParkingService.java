package com.smartparking.backend.service.impl;

import com.smartparking.backend.dto.request.ParkingRequest;
import com.smartparking.backend.dto.response.ParkingResponse;
import com.smartparking.backend.entities.AdminParking;
import com.smartparking.backend.entities.Image;
import com.smartparking.backend.entities.Parking;
import com.smartparking.backend.entities.Plan;
import com.smartparking.backend.repository.AdminParkingRepository;
import com.smartparking.backend.repository.ParkingRepository;
import com.smartparking.backend.repository.PlanRepository;
import com.smartparking.backend.service.interfaces.IParkingService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import java.util.List;
import java.util.stream.Collectors;

import org.springframework.transaction.annotation.Transactional;

@Service
public class ParkingService implements IParkingService {

    @Autowired
    private ParkingRepository parkingRepository;

    @Autowired
    private AdminParkingRepository adminParkingRepository;

    @Autowired
    private PlanRepository planRepository;

    // ─── Créer ────────────────────────────────────────────
    @Override
    @Transactional
    public ParkingResponse creer(ParkingRequest request) {
        AdminParking admin = adminParkingRepository.findById(request.getAdminParkingId())
                .orElseThrow(() -> new RuntimeException("AdminParking non trouvé"));

        Parking parking = new Parking();
        parking.setNom(request.getNom());
        parking.setAdresse(request.getAdresse());
        parking.setCapaciteTotale(request.getCapaciteTotale());
        parking.setNbPlacesDisponibles(request.getCapaciteTotale());
        parking.setUrlParking(request.getUrlParking());
        parking.setLocalisationParking(request.getLocalisationParking());
        parking.setLogoParking(request.getLogoParking());
        parking.setAdminParking(admin);

        // Créer un plan par défaut si nbEtages ou nbEntrees sont fournis
        if (request.getNbEtages() != null || request.getNbEntrees() != null) {
            Plan plan = new Plan();
            plan.setNbEtage(request.getNbEtages());
            plan.setNbEntrees(request.getNbEntrees());
            plan.setParking(parking);
            parking.setPlan(plan);
        }

        return toResponse(parkingRepository.save(parking));
    }

    // ─── Lister tous ──────────────────────────────────────
    @Override
    public List<ParkingResponse> listerTous() {
        return parkingRepository.findAll()
                .stream()
                .map(this::toResponse)
                .collect(Collectors.toList());
    }

    // ─── Trouver par ID ───────────────────────────────────
    @Override
    public ParkingResponse trouverParId(Long id) {
        Parking parking = parkingRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Parking non trouvé avec l'id : " + id));
        return toResponse(parking);
    }

    // ─── Parkings disponibles ─────────────────────────────
    @Override
    public List<ParkingResponse> listerDisponibles() {
        return parkingRepository.findParkingsDisponibles()
                .stream()
                .map(this::toResponse)
                .collect(Collectors.toList());
    }

    // ─── Rechercher par nom ───────────────────────────────
    @Override
    public List<ParkingResponse> rechercherParNom(String nom) {
        return parkingRepository.findByNomContaining(nom)
                .stream()
                .map(this::toResponse)
                .collect(Collectors.toList());
    }

    // ─── Modifier ─────────────────────────────────────────
    @Override
    @Transactional
    public ParkingResponse modifier(Long id, ParkingRequest request) {
        Parking parking = parkingRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Parking non trouvé"));

        parking.setNom(request.getNom());
        parking.setAdresse(request.getAdresse());
        parking.setCapaciteTotale(request.getCapaciteTotale());
        parking.setUrlParking(request.getUrlParking());
        parking.setLocalisationParking(request.getLocalisationParking());
        parking.setLogoParking(request.getLogoParking());

        // Mettre à jour l'admin assigné
        if (request.getAdminParkingId() != null) {
            AdminParking admin = adminParkingRepository.findById(request.getAdminParkingId())
                    .orElseThrow(() -> new RuntimeException("AdminParking non trouvé"));
            parking.setAdminParking(admin);
        }

        // Mettre à jour ou créer le plan
        if (request.getNbEtages() != null || request.getNbEntrees() != null) {
            Plan plan = parking.getPlan();
            if (plan == null) {
                plan = new Plan();
                plan.setParking(parking);
                parking.setPlan(plan);
            }
            plan.setNbEtage(request.getNbEtages());
            plan.setNbEntrees(request.getNbEntrees());
        }

        return toResponse(parkingRepository.save(parking));
    }

    // ─── Supprimer ────────────────────────────────────────
    @Override
    @Transactional
    public void supprimer(Long id) {
        if (!parkingRepository.existsById(id)) {
            throw new RuntimeException("Parking non trouvé avec l'id : " + id);
        }
        parkingRepository.deleteById(id);
    }

    // ─── Mapper vers Response ─────────────────────────────
    private ParkingResponse toResponse(Parking p) {
        ParkingResponse response = new ParkingResponse();
        response.setId(p.getId());
        response.setNom(p.getNom());
        response.setAdresse(p.getAdresse());
        response.setCapaciteTotale(p.getCapaciteTotale());
        response.setNbPlacesDisponibles(p.getNbPlacesDisponibles());
        response.setUrlParking(p.getUrlParking());
        response.setLocalisationParking(p.getLocalisationParking());
        response.setLogoParking(p.getLogoParking());
        if (p.getAdminParking() != null) {
            response.setAdminParkingId(p.getAdminParking().getId());
            response.setAdminParkingNom(p.getAdminParking().getNom()
                    + " " + p.getAdminParking().getPrenom());
        }
        if (p.getCapaciteTotale() != null && p.getCapaciteTotale() > 0) {
            double taux = ((double)(p.getCapaciteTotale() - p.getNbPlacesDisponibles())
                    / p.getCapaciteTotale()) * 100;
            response.setTauxOccupation(taux);
        }
        if (p.getPlan() != null) {
            response.setPlanId(p.getPlan().getId());
            response.setNbEtages(p.getPlan().getNbEtage());
            response.setNbEntrees(p.getPlan().getNbEntrees());
        }
        if (p.getImages() != null) {
            response.setImageUrls(p.getImages().stream()
                    .map(Image::getUrl)
                    .collect(java.util.stream.Collectors.toList()));
        }
        return response;
    }

    @Override
    public List<ParkingResponse> listerParAdmin(Long adminId) {
        return parkingRepository.findAll().stream()
                .filter(p -> p.getAdminParking() != null && p.getAdminParking().getId().equals(adminId))
                .map(this::toResponse)
                .collect(Collectors.toList());
    }
}