package com.smartparking.backend.service.impl;

import com.smartparking.backend.dto.request.ReservationRequest;
import com.smartparking.backend.dto.response.ReservationResponse;
import com.smartparking.backend.entities.*;
import com.smartparking.backend.repository.*;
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
import static org.mockito.ArgumentMatchers.*;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class ReservationServiceTest {

    @Mock
    private ReservationRepository reservationRepository;

    @Mock
    private PlaceRepository placeRepository;

    @Mock
    private ConducteurRepository conducteurRepository;

    @Mock
    private VehiculeRepository vehiculeRepository;

    @Mock
    private TarifRepository tarifRepository;

    @Mock
    private ParkingRepository parkingRepository;

    @InjectMocks
    private ReservationService reservationService;

    private ReservationRequest reservationRequest;
    private Place place;
    private Conducteur conducteur;
    private Vehicule vehicule;
    private Parking parking;
    private Tarif tarif;
    private Reservation reservation;

    @BeforeEach
    void setUp() {
        reservationRequest = new ReservationRequest();
        reservationRequest.setDateDebut(LocalDateTime.now().plusHours(1));
        reservationRequest.setDateFin(LocalDateTime.now().plusHours(3));
        reservationRequest.setPlaceId(1L);
        reservationRequest.setConducteurId(1L);
        reservationRequest.setVehiculeId(1L);

        parking = new Parking();
        parking.setId(1L);
        parking.setNom("Parking Central");
        parking.setCapaciteTotale(100);
        parking.setNbPlacesDisponibles(50);

        place = new Place();
        place.setId(1L);
        place.setNumero("A1");
        place.setType("VOITURE");
        place.setStatut("LIBRE");
        place.setParking(parking);

        conducteur = new Conducteur();
        conducteur.setId(1L);
        conducteur.setNom("Dupont");
        conducteur.setPrenom("Jean");

        vehicule = new Vehicule();
        vehicule.setId(1L);
        vehicule.setMatricule("AB-123-CD");

        tarif = new Tarif();
        tarif.setPrixHeure(5.0);
        tarif.setPrixJour(50.0);
        tarif.setPrixMois(500.0);

        reservation = new Reservation();
        reservation.setId(1L);
        reservation.setDateDebut(reservationRequest.getDateDebut());
        reservation.setDateFin(reservationRequest.getDateFin());
        reservation.setStatut("EN_ATTENTE");
        reservation.setMontantTotal(10.0);
        reservation.setConducteur(conducteur);
        reservation.setPlace(place);
        reservation.setVehicule(vehicule);
    }

    // ─── TEST CRÉER AVEC REQUEST VALIDE ─────────────────────────────
    @Test
    void creer_WithValidRequest_ShouldReturnReservation() {
        when(placeRepository.findById(1L)).thenReturn(Optional.of(place));
        when(reservationRepository.findConflits(anyLong(), any(), any())).thenReturn(List.of());
        when(conducteurRepository.findById(1L)).thenReturn(Optional.of(conducteur));
        when(vehiculeRepository.findById(1L)).thenReturn(Optional.of(vehicule));
        when(tarifRepository.findByParkingIdAndTypeVehicule(anyLong(), anyString())).thenReturn(List.of(tarif));
        when(reservationRepository.save(any(Reservation.class))).thenReturn(reservation);
        when(placeRepository.save(any(Place.class))).thenReturn(place);
        when(parkingRepository.save(any(Parking.class))).thenReturn(parking);

        ReservationResponse response = reservationService.creer(reservationRequest);

        assertNotNull(response);
        assertEquals("EN_ATTENTE", response.getStatut());
    }

    // ─── TEST CRÉER AVEC PLACE INDISPONIBLE ─────────────────────────
    @Test
    void creer_WithUnavailablePlace_ShouldThrowException() {
        place.setStatut("OCCUPEE");
        when(placeRepository.findById(1L)).thenReturn(Optional.of(place));

        RuntimeException exception = assertThrows(RuntimeException.class, () -> {
            reservationService.creer(reservationRequest);
        });

        assertEquals("Cette place n'est pas disponible", exception.getMessage());
    }

    // ─── TEST ANNULER ───────────────────────────────────────────────
    @Test
    void annuler_ShouldLiberatePlace() {
        when(reservationRepository.findById(1L)).thenReturn(Optional.of(reservation));
        when(placeRepository.save(any(Place.class))).thenReturn(place);
        when(parkingRepository.save(any(Parking.class))).thenReturn(parking);
        when(reservationRepository.save(any(Reservation.class))).thenReturn(reservation);

        ReservationResponse response = reservationService.annuler(1L);

        assertNotNull(response);
        assertEquals("ANNULEE", response.getStatut());
    }
}