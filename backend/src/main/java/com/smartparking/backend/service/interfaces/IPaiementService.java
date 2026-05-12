package com.smartparking.backend.service.interfaces;

import com.smartparking.backend.dto.request.PaiementRequest;
import com.smartparking.backend.dto.response.PaiementResponse;
import java.util.List;

public interface IPaiementService {

    /**
     * Effectuer un paiement
     */
    PaiementResponse effectuer(PaiementRequest request);

    /**
     * Valider un paiement
     */
    PaiementResponse valider(Long id);

    /**
     * Lister les paiements par statut
     */
    List<PaiementResponse> listerParStatut(String statut);

    /**
     * Calculer le revenu total d'un parking
     */
    Double revenuParking(Long parkingId);
}