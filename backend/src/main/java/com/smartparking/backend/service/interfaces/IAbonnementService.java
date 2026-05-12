package com.smartparking.backend.service.interfaces;

import com.smartparking.backend.dto.request.AbonnementRequest;
import com.smartparking.backend.dto.response.AbonnementResponse;
import java.time.LocalDate;
import java.util.List;

public interface IAbonnementService {

    /**
     * Créer un abonnement
     */
    AbonnementResponse creer(AbonnementRequest request);

    /**
     * Activer un abonnement (réactiver un abonnement suspendu)
     */
    AbonnementResponse activer(Long id);

    /**
     * Suspendre un abonnement
     */
    AbonnementResponse suspendre(Long id);

    /**
     * Renouveler un abonnement
     */
    AbonnementResponse renouveler(Long id, LocalDate nouvelleDateFin);

    /**
     * Lister les abonnements d'un conducteur
     */
    List<AbonnementResponse> listerParConducteur(Long conducteurId);
}