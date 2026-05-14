package com.smartparking.backend.service.impl;

import com.smartparking.backend.dto.request.ReservationRequest;
import com.smartparking.backend.dto.response.ReservationResponse;
import com.smartparking.backend.entities.*;
import com.smartparking.backend.repository.*;
import com.smartparking.backend.service.interfaces.IReservationService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import java.time.LocalDateTime;
import java.time.Duration;
import java.util.List;
import java.util.stream.Collectors;

import org.springframework.transaction.annotation.Transactional;

@Service
public class ReservationService implements IReservationService {

    @Autowired
    private ReservationRepository reservationRepository;

    @Autowired
    private PlaceRepository placeRepository;

    @Autowired
    private ConducteurRepository conducteurRepository;

    @Autowired
    private VehiculeRepository vehiculeRepository;

    @Autowired
    private TarifRepository tarifRepository;

    @Autowired
    private ParkingRepository parkingRepository;

    @Autowired
    private SynchronizationService synchronizationService;

    // ─── Créer réservation ────────────────────────────────
    @Override
    @Transactional
    public ReservationResponse creer(ReservationRequest request) {

        // Vérifier la synchronisation avec l'IoT avant de réserver
        if (!synchronizationService.synchroniserReservation(request)) {
            throw new RuntimeException("Place non disponible ou conflit de synchronisation détecté");
        }

        if (request.getDateFin().isBefore(request.getDateDebut())) {
            throw new RuntimeException("La date de fin doit être après la date de début");
        }

        Place place = placeRepository.findById(request.getPlaceId())
                .orElseThrow(() -> new RuntimeException("Place non trouvée"));

        if (!"LIBRE".equals(place.getStatut())) {
            throw new RuntimeException("Cette place n'est pas disponible");
        }

        List<Reservation> conflits = reservationRepository.findConflits(
                request.getPlaceId(),
                request.getDateDebut(),
                request.getDateFin()
        );

        if (!conflits.isEmpty()) {
            throw new RuntimeException("Cette place est déjà réservée pour cette période");
        }

        Conducteur conducteur = conducteurRepository.findById(request.getConducteurId())
                .orElseThrow(() -> new RuntimeException("Conducteur non trouvé"));

        Vehicule vehicule = vehiculeRepository.findById(request.getVehiculeId())
                .orElseThrow(() -> new RuntimeException("Véhicule non trouvé"));

        double montant = calculerMontant(place, request.getDateDebut(), request.getDateFin());

        Reservation reservation = new Reservation();
        reservation.setDateDebut(request.getDateDebut());
        reservation.setDateFin(request.getDateFin());
        reservation.setStatut("EN_ATTENTE");
        reservation.setMontantTotal(montant);
        reservation.setConducteur(conducteur);
        reservation.setPlace(place);
        reservation.setVehicule(vehicule);

        place.setStatut("RESERVEE");
        placeRepository.save(place);

        updateNbPlaces(place.getParking(), -1);

        return toResponse(reservationRepository.save(reservation));
    }

    // ─── Confirmer ────────────────────────────────────────
    @Override
    @Transactional
    public ReservationResponse confirmer(Long id) {
        Reservation reservation = reservationRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Réservation non trouvée"));
        reservation.setStatut("CONFIRMEE");
        return toResponse(reservationRepository.save(reservation));
    }

    // ─── Annuler ──────────────────────────────────────────
    @Override
    @Transactional
    public ReservationResponse annuler(Long id) {
        Reservation reservation = reservationRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Réservation non trouvée"));

        reservation.setStatut("ANNULEE");

        Place place = reservation.getPlace();
        place.setStatut("LIBRE");
        placeRepository.save(place);

        updateNbPlaces(place.getParking(), +1);

        return toResponse(reservationRepository.save(reservation));
    }

    // ─── Historique conducteur ────────────────────────────
    @Override
    public List<ReservationResponse> historiqueConducteur(Long conducteurId) {
        return reservationRepository.findHistoriqueConducteur(conducteurId)
                .stream()
                .map(this::toResponse)
                .collect(Collectors.toList());
    }

    // ─── Lister par parking ───────────────────────────────
    @Override
    public List<ReservationResponse> listerParParking(Long parkingId) {
        return reservationRepository.findByParkingId(parkingId)
                .stream()
                .map(this::toResponse)
                .collect(Collectors.toList());
    }

    // ─── Supprimer ────────────────────────────────────────
    @Override
    @Transactional
    public void supprimer(Long id) {
        Reservation reservation = reservationRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Réservation non trouvée"));

        // Si la réservation était active, on libère la place
        if (!"ANNULEE".equals(reservation.getStatut()) && !"TERMINEE".equals(reservation.getStatut())) {
            Place place = reservation.getPlace();
            if (place != null) {
                place.setStatut("LIBRE");
                placeRepository.save(place);
                updateNbPlaces(place.getParking(), +1);
            }
        }

        reservationRepository.delete(reservation);
    }

    // ─── Calculer montant ─────────────────────────────────
    private double calculerMontant(Place place, LocalDateTime debut, LocalDateTime fin) {
        long heures = Duration.between(debut, fin).toHours();
        if (heures < 1) heures = 1;

        List<Tarif> tarifs = tarifRepository.findByParkingIdAndTypeVehicule(
                place.getParking().getId(), place.getType()
        );

        if (tarifs.isEmpty()) {
            tarifs = tarifRepository.findByParkingId(place.getParking().getId());
        }

        if (!tarifs.isEmpty()) {
            Tarif tarif = tarifs.get(0);
            double montant;
            if (heures >= 720) {
                montant = (heures / 720.0) * tarif.getPrixMois();
            } else if (heures >= 24) {
                montant = (heures / 24.0) * tarif.getPrixJour();
            } else {
                montant = heures * tarif.getPrixHeure();
            }
            if (place.getReduction() != null && place.getReduction() > 0) {
                montant = montant * (1 - place.getReduction() / 100);
            }
            return montant;
        }
        return heures * 5.0;
    }

    // ─── Mise à jour places disponibles ───────────────────
    private void updateNbPlaces(Parking parking, int delta) {
        parking.setNbPlacesDisponibles(parking.getNbPlacesDisponibles() + delta);
        parkingRepository.save(parking);
    }

    // ─── Mapper ───────────────────────────────────────────
    private ReservationResponse toResponse(Reservation r) {
        ReservationResponse response = new ReservationResponse();
        response.setId(r.getId());
        response.setDateDebut(r.getDateDebut());
        response.setDateFin(r.getDateFin());
        response.setStatut(r.getStatut());
        response.setMontantTotal(r.getMontantTotal());
        if (r.getConducteur() != null) {
            response.setConducteurId(r.getConducteur().getId());
            response.setConducteurNom(r.getConducteur().getNom()
                    + " " + r.getConducteur().getPrenom());
        }
        if (r.getPlace() != null) {
            response.setPlaceId(r.getPlace().getId());
            response.setPlaceNumero(r.getPlace().getNumero());
            if (r.getPlace().getParking() != null) {
                response.setParkingNom(r.getPlace().getParking().getNom());
            }
        }
        if (r.getVehicule() != null) {
            response.setVehiculeId(r.getVehicule().getId());
            response.setVehiculeMatricule(r.getVehicule().getMatricule());
        }
        return response;
    }
}