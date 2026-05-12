package com.smartparking.backend.service.impl;

import com.smartparking.backend.dto.request.DetectionRequest;
import com.smartparking.backend.dto.response.DetectionResponse;
import com.smartparking.backend.entities.DetectionIA;
import com.smartparking.backend.entities.Parking;
import com.smartparking.backend.entities.Place;
import com.smartparking.backend.repository.DetectionIARepository;
import com.smartparking.backend.repository.ParkingRepository;
import com.smartparking.backend.repository.PlaceRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;

@Service
public class DetectionIAService {

    @Autowired
    private DetectionIARepository detectionRepository;

    @Autowired
    private PlaceRepository placeRepository;

    @Autowired
    private ParkingRepository parkingRepository;

    @Autowired
    private SynchronizationService synchronizationService;

    // ─── Recevoir détections depuis Raspberry Pi ──────────
    @Transactional
    public DetectionResponse traiterDetections(DetectionRequest request) {

        Parking parking = parkingRepository.findById(request.getParkingId())
                .orElseThrow(() -> new RuntimeException("Parking non trouvé : " + request.getParkingId()));

        // Synchroniser avec les réservations avant de traiter les détections
        // La logique intelligente de conflits (Matrice de décision) est exécutée ici
        synchronizationService.synchroniserDetectionIoT(request);

        List<DetectionResponse.DetectionPlaceResult> resultats = new ArrayList<>();

        for (DetectionRequest.DetectionPlaceRequest det : request.getDetections()) {

            Place place = placeRepository.findById(det.getPlaceId())
                    .orElseThrow(() -> new RuntimeException("Place non trouvée : " + det.getPlaceId()));

            if (!place.getParking().getId().equals(request.getParkingId())) {
                throw new RuntimeException("La place " + det.getPlaceId() +
                        " n'appartient pas au parking " + request.getParkingId());
            }

            String statutApresSynchro = place.getStatut(); // Le statut décidé par la Matrice
            String statutBrutIoT = det.getEtat() == 1 ? "OCCUPEE" : "LIBRE";

            // ⚠️ Chercher la détection la plus récente pour cette place
            DetectionIA detection = detectionRepository
                    .findDerniereDetectionParPlace(det.getPlaceId())
                    .orElse(new DetectionIA());  // Si pas trouvé, en créer une nouvelle

            // Mettre à jour les champs
            detection.setParking(parking);
            detection.setPlace(place);
            detection.setEtat(det.getEtat());
            detection.setStatutDetecte(statutBrutIoT);
            detection.setConfidence(det.getConfidence());
            detection.setDateDetection(LocalDateTime.now());
            detection.setIpRaspberry(request.getIpRaspberry());
            detection.setIdCamera(request.getIdCamera());
            detection.setUrlImage(det.getUrlImage());

            detectionRepository.save(detection);  // UPDATE si existe, INSERT si nouveau

            // Construire le résultat
            DetectionResponse.DetectionPlaceResult result = new DetectionResponse.DetectionPlaceResult();
            result.setPlaceId(place.getId());
            result.setPlaceNumero(place.getNumero());
            result.setEtat(det.getEtat());
            result.setStatutDetecte(statutBrutIoT);
            result.setConfidence(det.getConfidence());
            result.setAncienStatut(statutApresSynchro); // Pour informer du statut final retenu
            result.setChanged(false); // La logique est gérée dans la synchro
            resultats.add(result);
        }

        // ⚠️ Le nombre de places disponibles a déjà été mis à jour par la SynchronizationService !

        DetectionResponse response = new DetectionResponse();
        response.setStatus("SUCCESS");
        response.setMessage(resultats.size() + " détections enregistrées.");
        response.setParkingId(parking.getId());
        response.setParkingNom(parking.getNom());
        response.setTimestamp(LocalDateTime.now());
        response.setResultats(resultats);
        return response;
    }

    // ─── Historique d'un parking ──────────────────────────
    public List<DetectionIA> historiqueParking(Long parkingId) {
        return detectionRepository.findByParkingIdOrderByDate(parkingId);
    }

    // ─── Dernière détection d'une place ───────────────────
    public DetectionIA derniereDetection(Long placeId) {
        return detectionRepository.findDerniereDetectionParPlace(placeId)
                .orElseThrow(() -> new RuntimeException(
                        "Aucune détection pour la place : " + placeId));
    }
}