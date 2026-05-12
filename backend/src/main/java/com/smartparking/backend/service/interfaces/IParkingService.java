package com.smartparking.backend.service.interfaces;

import com.smartparking.backend.dto.request.ParkingRequest;
import com.smartparking.backend.dto.response.ParkingResponse;
import java.util.List;

public interface IParkingService {

    /**
     * Créer un nouveau parking
     */
    ParkingResponse creer(ParkingRequest request);

    /**
     * Lister tous les parkings
     */
    List<ParkingResponse> listerTous();

    /**
     * Trouver un parking par son ID
     */
    ParkingResponse trouverParId(Long id);

    /**
     * Lister les parkings avec places disponibles
     */
    List<ParkingResponse> listerDisponibles();

    /**
     * Rechercher des parkings par nom
     */
    List<ParkingResponse> rechercherParNom(String nom);

    /**
     * Modifier un parking
     */
    ParkingResponse modifier(Long id, ParkingRequest request);

    /**
     * Supprimer un parking
     */
    void supprimer(Long id);

    /**
     * Lister les parkings d'un administrateur
     */
    List<ParkingResponse> listerParAdmin(Long adminId);
}