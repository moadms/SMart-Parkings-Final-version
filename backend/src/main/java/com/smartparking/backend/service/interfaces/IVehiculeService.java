package com.smartparking.backend.service.interfaces;

import com.smartparking.backend.dto.request.VehiculeRequest;
import com.smartparking.backend.dto.response.VehiculeResponse;
import java.util.List;

public interface IVehiculeService {

    /**
     * Ajouter un véhicule
     */
    VehiculeResponse ajouter(VehiculeRequest request);

    /**
     * Lister les véhicules d'un conducteur
     */
    List<VehiculeResponse> listerParConducteur(Long conducteurId);

    /**
     * Trouver un véhicule par son ID
     */
    VehiculeResponse trouverParId(Long id);

    /**
     * Supprimer un véhicule
     */
    void supprimer(Long id);
}