package com.smartparking.backend.service.impl;

import com.smartparking.backend.dto.request.PaiementRequest;
import com.smartparking.backend.dto.response.PaiementResponse;
import com.smartparking.backend.entities.Paiement;
import com.smartparking.backend.entities.Reservation;
import com.smartparking.backend.repository.PaiementRepository;
import com.smartparking.backend.repository.ReservationRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class PaiementServiceTest {

    @Mock
    private PaiementRepository paiementRepository;

    @Mock
    private ReservationRepository reservationRepository;

    @InjectMocks
    private PaiementService paiementService;

    private PaiementRequest paiementRequest;
    private Reservation reservation;
    private Paiement paiement;

    @BeforeEach
    void setUp() {
        paiementRequest = new PaiementRequest();
        paiementRequest.setMontant(100.0);
        paiementRequest.setMethodePaiement("CARTE_BANCAIRE");
        paiementRequest.setReservationId(1L);

        reservation = new Reservation();
        reservation.setId(1L);
        reservation.setStatut("EN_ATTENTE");

        paiement = new Paiement();
        paiement.setId(1L);
        paiement.setMontant(100.0);
        paiement.setMethodePaiement("CARTE_BANCAIRE");
        paiement.setStatut("EN_ATTENTE");
        paiement.setDatePaiement(LocalDateTime.now());
        paiement.setReservation(reservation);
    }

    // ─── TEST EFFECTUER PAIEMENT ───────────────────────────
    @Test
    void effectuer_WithValidRequest_ShouldReturnPaiementResponse() {
        when(reservationRepository.findById(1L)).thenReturn(Optional.of(reservation));
        when(paiementRepository.findByReservationId(1L)).thenReturn(Optional.empty());
        when(paiementRepository.save(any(Paiement.class))).thenReturn(paiement);

        PaiementResponse response = paiementService.effectuer(paiementRequest);

        assertNotNull(response);
        assertEquals(100.0, response.getMontant());
        assertEquals("CARTE_BANCAIRE", response.getMethodePaiement());
        assertEquals("EN_ATTENTE", response.getStatut());
    }

    @Test
    void effectuer_WithNonExistentReservation_ShouldThrowException() {
        when(reservationRepository.findById(1L)).thenReturn(Optional.empty());

        RuntimeException exception = assertThrows(RuntimeException.class, () -> {
            paiementService.effectuer(paiementRequest);
        });

        assertEquals("Réservation non trouvée", exception.getMessage());
    }

    @Test
    void effectuer_WithExistingPaiement_ShouldThrowException() {
        when(reservationRepository.findById(1L)).thenReturn(Optional.of(reservation));
        when(paiementRepository.findByReservationId(1L)).thenReturn(Optional.of(paiement));

        RuntimeException exception = assertThrows(RuntimeException.class, () -> {
            paiementService.effectuer(paiementRequest);
        });

        assertEquals("Cette réservation a déjà un paiement", exception.getMessage());
    }

    // ─── TEST VALIDER PAIEMENT ─────────────────────────────
    @Test
    void valider_WithValidId_ShouldReturnValidePaiement() {
        when(paiementRepository.findById(1L)).thenReturn(Optional.of(paiement));
        when(paiementRepository.save(any(Paiement.class))).thenReturn(paiement);
        when(reservationRepository.save(any(Reservation.class))).thenReturn(reservation);

        PaiementResponse response = paiementService.valider(1L);

        assertNotNull(response);
        assertEquals("VALIDE", response.getStatut());
    }

    @Test
    void valider_WithInvalidId_ShouldThrowException() {
        when(paiementRepository.findById(99L)).thenReturn(Optional.empty());

        RuntimeException exception = assertThrows(RuntimeException.class, () -> {
            paiementService.valider(99L);
        });

        assertEquals("Paiement non trouvé", exception.getMessage());
    }

    // ─── TEST LISTER PAR STATUT ────────────────────────────
    @Test
    void listerParStatut_ShouldReturnList() {
        when(paiementRepository.findByStatut("EN_ATTENTE")).thenReturn(List.of(paiement));

        List<PaiementResponse> responses = paiementService.listerParStatut("EN_ATTENTE");

        assertNotNull(responses);
        assertEquals(1, responses.size());
        assertEquals(100.0, responses.get(0).getMontant());
    }

    // ─── TEST REVENU PARKING ───────────────────────────────
    @Test
    void revenuParking_ShouldReturnTotal() {
        when(paiementRepository.getTotalRevenuParking(1L)).thenReturn(1500.0);

        Double revenu = paiementService.revenuParking(1L);

        assertEquals(1500.0, revenu);
    }

    @Test
    void revenuParking_WithNoPaiements_ShouldReturnZero() {
        when(paiementRepository.getTotalRevenuParking(1L)).thenReturn(null);

        Double revenu = paiementService.revenuParking(1L);

        assertEquals(0.0, revenu);
    }
}