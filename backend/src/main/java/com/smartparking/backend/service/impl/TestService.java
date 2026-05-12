package com.smartparking.backend.service.impl;

import com.smartparking.backend.dto.request.RegisterRequest;
import com.smartparking.backend.dto.request.ParkingRequest;
import com.smartparking.backend.dto.response.UtilisateurResponse;
import com.smartparking.backend.dto.response.ParkingResponse;
import com.smartparking.backend.entities.*;
import com.smartparking.backend.repository.*;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import java.util.List;
import java.util.stream.Collectors;

@Service
public class TestService {

    @Autowired
    private UtilisateurRepository utilisateurRepository;

    @Autowired
    private ConducteurRepository conducteurRepository;

    @Autowired
    private AdminParkingRepository adminParkingRepository;

    @Autowired
    private ParkingRepository parkingRepository;

    public UtilisateurResponse creerConducteur(RegisterRequest request) {
        Conducteur conducteur = new Conducteur();
        conducteur.setNom(request.getNom());
        conducteur.setPrenom(request.getPrenom());
        conducteur.setEmail(request.getEmail());
        conducteur.setMotDePasse(request.getMotDePasse());
        conducteur.setCin(request.getCin());
        conducteur.setNumDeTelephone(request.getNumDeTelephone());
        conducteur.setNumPermis(request.getNumPermis());
        conducteur.setRole("CONDUCTEUR");

        Conducteur saved = conducteurRepository.save(conducteur);

        UtilisateurResponse response = new UtilisateurResponse();
        response.setId(saved.getId());
        response.setNom(saved.getNom());
        response.setPrenom(saved.getPrenom());
        response.setEmail(saved.getEmail());
        response.setRole(saved.getRole());
        return response;
    }

    public UtilisateurResponse creerAdminParking(RegisterRequest request) {
        AdminParking admin = new AdminParking();
        admin.setNom(request.getNom());
        admin.setPrenom(request.getPrenom());
        admin.setEmail(request.getEmail());
        admin.setMotDePasse(request.getMotDePasse());
        admin.setCin(request.getCin());
        admin.setNumDeTelephone(request.getNumDeTelephone());
        admin.setRole("ADMIN_PARKING");
        admin.setActive(true);

        AdminParking saved = adminParkingRepository.save(admin);

        UtilisateurResponse response = new UtilisateurResponse();
        response.setId(saved.getId());
        response.setNom(saved.getNom());
        response.setPrenom(saved.getPrenom());
        response.setEmail(saved.getEmail());
        response.setRole(saved.getRole());
        response.setActive(saved.isActive());
        return response;
    }

    public ParkingResponse creerParking(ParkingRequest request) {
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

        Parking saved = parkingRepository.save(parking);

        ParkingResponse response = new ParkingResponse();
        response.setId(saved.getId());
        response.setNom(saved.getNom());
        response.setAdresse(saved.getAdresse());
        response.setCapaciteTotale(saved.getCapaciteTotale());
        response.setNbPlacesDisponibles(saved.getNbPlacesDisponibles());
        response.setUrlParking(saved.getUrlParking());
        response.setLocalisationParking(saved.getLocalisationParking());
        response.setLogoParking(saved.getLogoParking());
        response.setAdminParkingId(admin.getId());
        response.setAdminParkingNom(admin.getNom() + " " + admin.getPrenom());
        return response;
    }

    public List<UtilisateurResponse> getAllUtilisateurs() {
        return utilisateurRepository.findAll()
                .stream()
                .map(u -> {
                    UtilisateurResponse r = new UtilisateurResponse();
                    r.setId(u.getId());
                    r.setNom(u.getNom());
                    r.setPrenom(u.getPrenom());
                    r.setEmail(u.getEmail());
                    r.setRole(u.getRole());
                    return r;
                })
                .collect(Collectors.toList());
    }

    public List<ParkingResponse> getAllParkings() {
        return parkingRepository.findAll()
                .stream()
                .map(p -> {
                    ParkingResponse r = new ParkingResponse();
                    r.setId(p.getId());
                    r.setNom(p.getNom());
                    r.setAdresse(p.getAdresse());
                    r.setCapaciteTotale(p.getCapaciteTotale());
                    r.setNbPlacesDisponibles(p.getNbPlacesDisponibles());
                    if (p.getAdminParking() != null) {
                        r.setAdminParkingId(p.getAdminParking().getId());
                        r.setAdminParkingNom(p.getAdminParking().getNom());
                    }
                    return r;
                })
                .collect(Collectors.toList());
    }

    public boolean emailExiste(String email) {
        return utilisateurRepository.existsByEmail(email);
    }
}