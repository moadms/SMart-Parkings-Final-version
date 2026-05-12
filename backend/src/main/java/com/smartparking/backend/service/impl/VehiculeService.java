package com.smartparking.backend.service.impl;

import com.smartparking.backend.dto.request.VehiculeRequest;
import com.smartparking.backend.dto.response.VehiculeResponse;
import com.smartparking.backend.entities.Conducteur;
import com.smartparking.backend.entities.Vehicule;
import com.smartparking.backend.repository.ConducteurRepository;
import com.smartparking.backend.repository.VehiculeRepository;
import com.smartparking.backend.service.interfaces.IVehiculeService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import java.util.List;
import java.util.stream.Collectors;

import org.springframework.transaction.annotation.Transactional;

@Service
public class VehiculeService implements IVehiculeService {

    @Autowired
    private VehiculeRepository vehiculeRepository;

    @Autowired
    private ConducteurRepository conducteurRepository;

    // ─── Ajouter ──────────────────────────────────────────
    @Override
    @Transactional
    public VehiculeResponse ajouter(VehiculeRequest request) {
        if (vehiculeRepository.existsByMatricule(request.getMatricule())) {
            throw new RuntimeException("Matricule déjà existant : " + request.getMatricule());
        }

        Conducteur conducteur = conducteurRepository.findById(request.getConducteurId())
                .orElseThrow(() -> new RuntimeException("Conducteur non trouvé"));

        Vehicule vehicule = new Vehicule();
        vehicule.setMatricule(request.getMatricule());
        vehicule.setType(request.getType());
        vehicule.setConducteur(conducteur);

        return toResponse(vehiculeRepository.save(vehicule));
    }

    // ─── Lister par conducteur ────────────────────────────
    @Override
    public List<VehiculeResponse> listerParConducteur(Long conducteurId) {
        return vehiculeRepository.findByConducteurId(conducteurId)
                .stream()
                .map(this::toResponse)
                .collect(Collectors.toList());
    }

    // ─── Trouver par ID ───────────────────────────────────
    @Override
    public VehiculeResponse trouverParId(Long id) {
        Vehicule vehicule = vehiculeRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Véhicule non trouvé"));
        return toResponse(vehicule);
    }

    // ─── Supprimer ────────────────────────────────────────
    @Override
    @Transactional
    public void supprimer(Long id) {
        if (!vehiculeRepository.existsById(id)) {
            throw new RuntimeException("Véhicule non trouvé");
        }
        vehiculeRepository.deleteById(id);
    }

    // ─── Mapper ───────────────────────────────────────────
    public VehiculeResponse toResponse(Vehicule v) {
        VehiculeResponse response = new VehiculeResponse();
        response.setId(v.getId());
        response.setMatricule(v.getMatricule());
        response.setType(v.getType());
        if (v.getConducteur() != null) {
            response.setConducteurId(v.getConducteur().getId());
            response.setConducteurNom(v.getConducteur().getNom()
                    + " " + v.getConducteur().getPrenom());
        }
        return response;
    }
}