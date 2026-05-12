package com.smartparking.backend.service.impl;

import com.smartparking.backend.dto.request.PlaceRequest;
import com.smartparking.backend.dto.request.PlaceBatchRequest;
import com.smartparking.backend.dto.response.PlaceResponse;
import com.smartparking.backend.entities.Parking;
import com.smartparking.backend.entities.Place;
import com.smartparking.backend.repository.ParkingRepository;
import com.smartparking.backend.repository.PlaceRepository;
import com.smartparking.backend.service.interfaces.IPlaceService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import java.util.List;
import java.util.Set;
import java.util.HashSet;
import java.util.stream.Collectors;

import org.springframework.transaction.annotation.Transactional;

@Service
public class PlaceService implements IPlaceService {

    @Autowired
    private PlaceRepository placeRepository;

    @Autowired
    private ParkingRepository parkingRepository;

    // ─── Créer ────────────────────────────────────────────
    @Override
    @Transactional
    public PlaceResponse creer(PlaceRequest request) {
        Parking parking = parkingRepository.findById(request.getParkingId())
                .orElseThrow(() -> new RuntimeException("Parking non trouvé"));

        Place place = new Place();
        place.setNumero(request.getNumero());
        place.setType(request.getType());
        place.setStatut(request.getStatut() != null ? request.getStatut() : "LIBRE");
        place.setBloc(request.getBloc());
        place.setReduction(request.getReduction());
        place.setPosX(request.getPosX());
        place.setPosY(request.getPosY());
        place.setPosW(request.getPosW());
        place.setPosH(request.getPosH());
        place.setPosR(request.getPosR());
        place.setParking(parking);

        return toResponse(placeRepository.save(place));
    }

    // ─── Batch ────────────────────────────────────────────
    @Override
    @Transactional
    public List<PlaceResponse> enregistrerBatch(PlaceBatchRequest request) {
        Parking parking = parkingRepository.findById(request.getParkingId())
                .orElseThrow(() -> new RuntimeException("Parking non trouvé"));

        // 1. Identifier les places à supprimer (celles qui sont en base pour ce bloc mais pas dans la requête)
        List<Place> existingPlaces = placeRepository.findByParkingId(request.getParkingId())
                .stream()
                .filter(p -> p.getBloc() != null && p.getBloc().equals(request.getBloc()))
                .collect(Collectors.toList());

        Set<Long> requestIds = request.getPlaces().stream()
                .map(PlaceRequest::getId)
                .filter(java.util.Objects::nonNull)
                .collect(Collectors.toSet());

        List<Place> toDelete = existingPlaces.stream()
                .filter(p -> !requestIds.contains(p.getId()))
                .collect(Collectors.toList());

        placeRepository.deleteAll(toDelete);

        // 2. Créer ou Mettre à jour les places
        List<Place> toSave = request.getPlaces().stream().map(req -> {
            Place p;
            if (req.getId() != null) {
                p = placeRepository.findById(req.getId())
                        .orElse(new Place());
            } else {
                p = new Place();
            }
            p.setNumero(req.getNumero());
            p.setType(req.getType());
            p.setStatut(req.getStatut());
            p.setBloc(request.getBloc());
            p.setReduction(req.getReduction());
            p.setPosX(req.getPosX());
            p.setPosY(req.getPosY());
            p.setPosW(req.getPosW());
            p.setPosH(req.getPosH());
            p.setPosR(req.getPosR());
            p.setParking(parking);
            return p;
        }).collect(Collectors.toList());

        return placeRepository.saveAll(toSave).stream()
                .map(this::toResponse)
                .collect(Collectors.toList());
    }

    // ─── Lister par parking ───────────────────────────────
    @Override
    public List<PlaceResponse> listerParParking(Long parkingId) {
        return placeRepository.findByParkingId(parkingId)
                .stream()
                .map(this::toResponse)
                .collect(Collectors.toList());
    }

    // ─── Places libres ────────────────────────────────────
    @Override
    public List<PlaceResponse> listerPlacesLibres(Long parkingId) {
        return placeRepository.findPlacesLibres(parkingId)
                .stream()
                .map(this::toResponse)
                .collect(Collectors.toList());
    }

    // ─── Trouver par ID ───────────────────────────────────
    @Override
    public PlaceResponse trouverParId(Long id) {
        Place place = placeRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Place non trouvée"));
        return toResponse(place);
    }

    // ─── Modifier statut ──────────────────────────────────
    @Override
    @Transactional
    public PlaceResponse modifierStatut(Long id, String statut) {
        Place place = placeRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Place non trouvée"));
        place.setStatut(statut);
        return toResponse(placeRepository.save(place));
    }

    // ─── Supprimer ────────────────────────────────────────
    @Override
    @Transactional
    public void supprimer(Long id) {
        if (!placeRepository.existsById(id)) {
            throw new RuntimeException("Place non trouvée");
        }
        placeRepository.deleteById(id);
    }

    // ─── Mapper ───────────────────────────────────────────
    private PlaceResponse toResponse(Place p) {
        PlaceResponse response = new PlaceResponse();
        response.setId(p.getId());
        response.setNumero(p.getNumero());
        response.setType(p.getType());
        response.setStatut(p.getStatut());
        response.setBloc(p.getBloc());
        response.setReduction(p.getReduction());
        response.setPosX(p.getPosX());
        response.setPosY(p.getPosY());
        response.setPosW(p.getPosW());
        response.setPosH(p.getPosH());
        response.setPosR(p.getPosR());
        if (p.getParking() != null) {
            response.setParkingId(p.getParking().getId());
            response.setParkingNom(p.getParking().getNom());
        }
        return response;
    }
}