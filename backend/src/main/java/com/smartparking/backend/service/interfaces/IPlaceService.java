package com.smartparking.backend.service.interfaces;

import com.smartparking.backend.dto.request.PlaceRequest;
import com.smartparking.backend.dto.request.PlaceBatchRequest;
import com.smartparking.backend.dto.response.PlaceResponse;
import java.util.List;

public interface IPlaceService {

    /**
     * Créer une nouvelle place
     */
    PlaceResponse creer(PlaceRequest request);

    /**
     * Lister les places d'un parking
     */
    List<PlaceResponse> listerParParking(Long parkingId);

    /**
     * Lister les places libres d'un parking
     */
    List<PlaceResponse> listerPlacesLibres(Long parkingId);

    /**
     * Trouver une place par son ID
     */
    PlaceResponse trouverParId(Long id);

    /**
     * Modifier le statut d'une place
     */
    PlaceResponse modifierStatut(Long id, String statut);

    /**
     * Supprimer une place
     */
    void supprimer(Long id);

    /**
     * Enregistrer un lot de places (création/mise à jour/suppression)
     */
    List<PlaceResponse> enregistrerBatch(PlaceBatchRequest request);
}