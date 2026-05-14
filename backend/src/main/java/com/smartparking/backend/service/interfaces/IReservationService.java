package com.smartparking.backend.service.interfaces;

import com.smartparking.backend.dto.request.ReservationRequest;
import com.smartparking.backend.dto.response.ReservationResponse;
import java.util.List;

public interface IReservationService {

    /**
     * Créer une réservation
     */
    ReservationResponse creer(ReservationRequest request);

    /**
     * Confirmer une réservation
     */
    ReservationResponse confirmer(Long id);

    /**
     * Annuler une réservation
     */
    ReservationResponse annuler(Long id);

    /**
     * Historique des réservations d'un conducteur
     */
    List<ReservationResponse> historiqueConducteur(Long conducteurId);

    /**
     * Lister les réservations d'un parking
     */
    List<ReservationResponse> listerParParking(Long parkingId);

    /**
     * Supprimer une réservation
     */
    void supprimer(Long id);
}