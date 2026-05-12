package com.smartparking.backend.service.impl;

import com.smartparking.backend.dto.request.PaiementRequest;
import com.smartparking.backend.dto.response.PaiementResponse;
import com.smartparking.backend.entities.Paiement;
import com.smartparking.backend.entities.Reservation;
import com.smartparking.backend.repository.PaiementRepository;
import com.smartparking.backend.repository.ReservationRepository;
import com.smartparking.backend.service.interfaces.IPaiementService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import java.time.LocalDateTime;
import java.util.List;
import java.util.stream.Collectors;

import org.springframework.transaction.annotation.Transactional;

@Service
public class PaiementService implements IPaiementService {

    @Autowired
    private PaiementRepository paiementRepository;

    @Autowired
    private ReservationRepository reservationRepository;

    // ─── Effectuer paiement ───────────────────────────────
    @Override
    @Transactional
    public PaiementResponse effectuer(PaiementRequest request) {
        Reservation reservation = reservationRepository.findById(request.getReservationId())
                .orElseThrow(() -> new RuntimeException("Réservation non trouvée"));

        paiementRepository.findByReservationId(request.getReservationId())
                .ifPresent(p -> { throw new RuntimeException("Cette réservation a déjà un paiement"); });

        Paiement paiement = new Paiement();
        paiement.setMontant(request.getMontant());
        paiement.setDatePaiement(LocalDateTime.now());
        paiement.setMethodePaiement(request.getMethodePaiement());
        paiement.setStatut("EN_ATTENTE");
        paiement.setReservation(reservation);

        return toResponse(paiementRepository.save(paiement));
    }

    // ─── Valider paiement ─────────────────────────────────
    @Override
    @Transactional
    public PaiementResponse valider(Long id) {
        Paiement paiement = paiementRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Paiement non trouvé"));

        paiement.setStatut("VALIDE");

        Reservation reservation = paiement.getReservation();
        reservation.setStatut("CONFIRMEE");
        reservationRepository.save(reservation);

        return toResponse(paiementRepository.save(paiement));
    }

    // ─── Lister par statut ────────────────────────────────
    @Override
    public List<PaiementResponse> listerParStatut(String statut) {
        return paiementRepository.findByStatut(statut)
                .stream()
                .map(this::toResponse)
                .collect(Collectors.toList());
    }

    // ─── Revenu total parking ─────────────────────────────
    @Override
    public Double revenuParking(Long parkingId) {
        Double revenu = paiementRepository.getTotalRevenuParking(parkingId);
        return revenu != null ? revenu : 0.0;
    }

    // ─── Mapper ───────────────────────────────────────────
    private PaiementResponse toResponse(Paiement p) {
        PaiementResponse response = new PaiementResponse();
        response.setId(p.getId());
        response.setMontant(p.getMontant());
        response.setDatePaiement(p.getDatePaiement());
        response.setMethodePaiement(p.getMethodePaiement());
        response.setStatut(p.getStatut());
        if (p.getReservation() != null) {
            response.setReservationId(p.getReservation().getId());
        }
        return response;
    }
}