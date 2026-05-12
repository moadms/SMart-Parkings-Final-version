package com.smartparking.backend.service.impl;

import com.smartparking.backend.dto.request.TarifRequest;
import com.smartparking.backend.dto.response.TarifResponse;
import com.smartparking.backend.entities.Parking;
import com.smartparking.backend.entities.Tarif;
import com.smartparking.backend.repository.ParkingRepository;
import com.smartparking.backend.repository.TarifRepository;
import com.smartparking.backend.service.interfaces.ITarifService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import java.util.List;
import java.util.stream.Collectors;

import org.springframework.transaction.annotation.Transactional;

@Service
public class TarifService implements ITarifService {

    @Autowired
    private TarifRepository tarifRepository;

    @Autowired
    private ParkingRepository parkingRepository;

    // ─── Créer ────────────────────────────────────────────
    @Override
    @Transactional
    public TarifResponse creer(TarifRequest request) {
        Parking parking = parkingRepository.findById(request.getParkingId())
                .orElseThrow(() -> new RuntimeException("Parking non trouvé"));

        Tarif tarif = new Tarif();
        tarif.setPrixHeure(request.getPrixHeure());
        tarif.setPrixJour(request.getPrixJour());
        tarif.setPrixMois(request.getPrixMois());
        tarif.setTypeVehicule(request.getTypeVehicule());
        tarif.setReduction(request.getReduction());
        tarif.setParking(parking);

        return toResponse(tarifRepository.save(tarif));
    }

    // ─── Lister par parking ───────────────────────────────
    @Override
    public List<TarifResponse> listerParParking(Long parkingId) {
        return tarifRepository.findByParkingId(parkingId)
                .stream()
                .map(this::toResponse)
                .collect(Collectors.toList());
    }

    // ─── Modifier ─────────────────────────────────────────
    @Override
    @Transactional
    public TarifResponse modifier(Long id, TarifRequest request) {
        Tarif tarif = tarifRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Tarif non trouvé"));

        tarif.setPrixHeure(request.getPrixHeure());
        tarif.setPrixJour(request.getPrixJour());
        tarif.setPrixMois(request.getPrixMois());
        tarif.setTypeVehicule(request.getTypeVehicule());
        tarif.setReduction(request.getReduction());

        return toResponse(tarifRepository.save(tarif));
    }

    // ─── Supprimer ────────────────────────────────────────
    @Override
    @Transactional
    public void supprimer(Long id) {
        if (!tarifRepository.existsById(id)) {
            throw new RuntimeException("Tarif non trouvé");
        }
        tarifRepository.deleteById(id);
    }

    // ─── Mapper ───────────────────────────────────────────
    private TarifResponse toResponse(Tarif t) {
        TarifResponse response = new TarifResponse();
        response.setId(t.getId());
        response.setPrixHeure(t.getPrixHeure());
        response.setPrixJour(t.getPrixJour());
        response.setPrixMois(t.getPrixMois());
        response.setTypeVehicule(t.getTypeVehicule());
        response.setReduction(t.getReduction());
        if (t.getParking() != null) {
            response.setParkingId(t.getParking().getId());
            response.setParkingNom(t.getParking().getNom());
        }
        return response;
    }
}