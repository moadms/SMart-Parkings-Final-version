package com.smartparking.backend.service.impl;

import com.smartparking.backend.dto.request.DetectionRequest;
import com.smartparking.backend.dto.request.ReservationRequest;
import com.smartparking.backend.entities.*;
import com.smartparking.backend.repository.*;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.List;
import java.util.logging.Logger;

/**
 * Service de synchronisation entre le frontend, le backend et le Raspberry Pi
 * Gère la cohérence des données entre les réservations et les détections IoT
 */
@Service
public class SynchronizationService {

    private static final Logger logger = Logger.getLogger(SynchronizationService.class.getName());

    @Autowired
    private ReservationRepository reservationRepository;

    @Autowired
    private PlaceRepository placeRepository;

    @Autowired
    private DetectionIARepository detectionRepository;

    @Autowired
    private ParkingRepository parkingRepository;

    @Autowired
    private NotificationRepository notificationRepository;

    /**
     * Vérifie et synchronise le statut d'une place lors d'une réservation
     * Compare avec la dernière détection IoT pour éviter les conflits
     */
    @Transactional
    public boolean synchroniserReservation(ReservationRequest request) {
        logger.info("Synchronisation réservation pour place " + request.getPlaceId());

        Place place = placeRepository.findById(request.getPlaceId())
                .orElseThrow(() -> new RuntimeException("Place non trouvée"));

        // Vérifier la dernière détection IoT
        DetectionIA derniereDetection = detectionRepository
                .findDerniereDetectionParPlace(request.getPlaceId())
                .orElse(null);

        if (derniereDetection != null) {
            boolean estLibreSelonIoT = "LIBRE".equals(derniereDetection.getStatutDetecte());
            boolean estLibreSelonBD = "LIBRE".equals(place.getStatut());

            logger.info("Dernière détection IoT: " + derniereDetection.getStatutDetecte() +
                    ", Statut BD: " + place.getStatut());

            // Si l'IoT dit que la place est occupée mais la BD dit libre
            if (!estLibreSelonIoT && estLibreSelonBD) {
                logger.warning("Conflit détecté: IoT dit occupé, BD dit libre. Synchronisation...");
                place.setStatut("OCCUPEE");
                placeRepository.save(place);
                return false; // Bloquer la réservation
            }

            // Si l'IoT dit que la place est libre mais la BD dit occupée
            if (estLibreSelonIoT && !estLibreSelonBD) {
                logger.info("Mise à jour: IoT dit libre, BD dit occupé. Synchronisation...");
                place.setStatut("LIBRE");
                placeRepository.save(place);
            }
        }

        // Vérifier les réservations actives
        List<Reservation> reservationsActives = reservationRepository
                .findConflits(request.getPlaceId(), request.getDateDebut(), request.getDateFin());

        if (!reservationsActives.isEmpty()) {
            logger.warning("Place déjà réservée pour cette période");
            return false;
        }

        return true;
    }

    /**
     * Met à jour le statut des places en se basant sur les détections IoT
     * et vérifie les conflits avec les réservations
     */
    @Transactional
    public void synchroniserDetectionIoT(DetectionRequest request) {
        logger.info("Synchronisation détection IoT pour parking " + request.getParkingId());

        for (DetectionRequest.DetectionPlaceRequest det : request.getDetections()) {
            Place place = placeRepository.findById(det.getPlaceId())
                    .orElseThrow(() -> new RuntimeException("Place non trouvée: " + det.getPlaceId()));

            String statutIoT = det.getEtat() == 1 ? "OCCUPEE" : "LIBRE";
            String statutBD = place.getStatut();

            // Vérifier s'il y a une réservation active/future
            boolean aReservationActive = reservationRepository.hasActiveOrFutureReservation(det.getPlaceId());

            logger.info("Place " + det.getPlaceId() +
                    " - IoT: " + statutIoT +
                    ", BD: " + statutBD +
                    ", Réservation active/future: " + aReservationActive);

            // Matrice de décision
            if (aReservationActive) {
                // Scénario 1 & 2 : Réservation = OUI.
                if ("OCCUPEE".equals(statutIoT)) {
                    // La voiture est physiquement là
                    if (!"OCCUPEE".equals(statutBD)) {
                        place.setStatut("OCCUPEE");
                        placeRepository.save(place);
                        logger.info("Place " + place.getNumero() + " : Voiture détectée sur place réservée -> OCCUPEE");
                    }
                } else {
                    // Réservée mais la voiture n'est pas encore là (ou est partie temporairement)
                    if (!"RESERVEE".equals(statutBD)) {
                        place.setStatut("RESERVEE");
                        placeRepository.save(place);
                        logger.info("Place " + place.getNumero() + " : Place réservée mais vide -> RESERVEE");
                    }
                }
            } else {
                // Scénario 3 & 4 : Réservation = NON.
                if ("OCCUPEE".equals(statutIoT)) {
                    if ("LIBRE".equals(statutBD)) {
                        // Scénario 4 : Voiture garée sans réservation !
                        logger.warning("ALERTE : Stationnement non autorisé détecté sur la place " + place.getNumero());

                        // Générer une notification
                        Notification alerte = new Notification();
                        alerte.setObjet("Stationnement non autorisé");
                        alerte.setMessage(
                                "La caméra a détecté un véhicule sur la place " + place.getNumero() + " (Parking: "
                                        + place.getParking().getNom() + ") mais aucune réservation n'est active.");
                        alerte.setType("ALERTE");
                        alerte.setDateEnvoi(LocalDateTime.now());
                        alerte.setLue(false);
                        if (place.getParking().getAdminParking() != null) {
                            alerte.setDestinataire(place.getParking().getAdminParking());
                        }
                        notificationRepository.save(alerte);
                    }

                    if (!"OCCUPEE".equals(statutBD)) {
                        place.setStatut("OCCUPEE");
                        placeRepository.save(place);
                        logger.info("Place " + place.getNumero() + " : Occupée sans réservation.");
                    }
                } else {
                    // Ni réservation, ni voiture
                    if (!"LIBRE".equals(statutBD)) {
                        place.setStatut("LIBRE");
                        placeRepository.save(place);
                        logger.info("Place " + place.getNumero() + " : Libre.");
                    }
                }
            }
        }

        // Mettre à jour le compteur de places disponibles
        updateCompteurPlacesDisponibles(request.getParkingId());
    }

    /**
     * Met à jour le nombre de places disponibles pour un parking
     */
    private void updateCompteurPlacesDisponibles(Long parkingId) {
        Parking parking = parkingRepository.findById(parkingId)
                .orElseThrow(() -> new RuntimeException("Parking non trouvé: " + parkingId));

        long placesLibres = placeRepository.countPlacesLibres(parkingId);
        parking.setNbPlacesDisponibles((int) placesLibres);
        parkingRepository.save(parking);

        logger.info("Parking " + parkingId + " - Places disponibles mises à jour: " + placesLibres);
    }

    /**
     * Vérifie l'état de synchronisation d'un parking
     */
    public boolean verifierSynchronisationParking(Long parkingId) {
        List<Place> places = placeRepository.findByParkingId(parkingId);
        boolean synchronise = true;

        for (Place place : places) {
            DetectionIA derniereDetection = detectionRepository
                    .findDerniereDetectionParPlace(place.getId())
                    .orElse(null);

            if (derniereDetection != null) {
                String statutIoT = derniereDetection.getStatutDetecte();
                String statutBD = place.getStatut();

                if (!statutIoT.equals(statutBD)) {
                    logger.warning("Place " + place.getId() + " non synchronisée: IoT=" +
                            statutIoT + ", BD=" + statutBD);
                    synchronise = false;
                }
            }
        }

        return synchronise;
    }

    /**
     * Force la synchronisation complète d'un parking
     */
    @Transactional
    public void forcerSynchronisationParking(Long parkingId) {
        logger.info("Forçage de la synchronisation pour le parking " + parkingId);

        List<Place> places = placeRepository.findByParkingId(parkingId);
        LocalDateTime maintenant = LocalDateTime.now();

        for (Place place : places) {
            // Vérifier les réservations actives
            List<Reservation> reservationsActives = reservationRepository
                    .findReservationsActivesPlace(place.getId(), maintenant);

            if (!reservationsActives.isEmpty()) {
                // Place réservée = occupée
                if (!"OCCUPEE".equals(place.getStatut())) {
                    place.setStatut("OCCUPEE");
                    placeRepository.save(place);
                }
            } else {
                // Pas de réservation = vérifier l'IoT
                DetectionIA derniereDetection = detectionRepository
                        .findDerniereDetectionParPlace(place.getId())
                        .orElse(null);

                if (derniereDetection != null) {
                    String statutIoT = derniereDetection.getStatutDetecte();
                    if (!statutIoT.equals(place.getStatut())) {
                        place.setStatut(statutIoT);
                        placeRepository.save(place);
                    }
                }
            }
        }

        updateCompteurPlacesDisponibles(parkingId);
        logger.info("Synchronisation forcée terminée pour le parking " + parkingId);
    }
}
