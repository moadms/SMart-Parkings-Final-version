package com.smartparking.backend.rmi.impl;

import com.smartparking.backend.dto.response.ParkingResponse;
import com.smartparking.backend.rmi.IParkingRmiService;
import com.smartparking.backend.rmi.dto.ParkingRmiResponse;
import com.smartparking.backend.service.interfaces.IParkingService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.rmi.RemoteException;
import java.util.List;
import java.util.stream.Collectors;

/**
 * Implémentation du service RMI.
 * C'est un simple bean Spring. Il sera exporté manuellement via RmiConfig.
 */
@Service
public class ParkingRmiServiceImpl implements IParkingRmiService {

    @Autowired
    private IParkingService parkingService;

    @Override
    public List<ParkingRmiResponse> listerTous() throws RemoteException {
        return parkingService.listerTous().stream()
                .map(this::toRmiResponse)
                .collect(Collectors.toList());
    }

    @Override
    public ParkingRmiResponse trouverParId(Long id) throws RemoteException {
        try {
            return toRmiResponse(parkingService.trouverParId(id));
        } catch (Exception e) {
            throw new RemoteException("Erreur lors de la récupération du parking avec id " + id, e);
        }
    }

    @Override
    public List<ParkingRmiResponse> listerDisponibles() throws RemoteException {
        return parkingService.listerDisponibles().stream()
                .map(this::toRmiResponse)
                .collect(Collectors.toList());
    }

    // --- Mapper Response -> RmiResponse
    private ParkingRmiResponse toRmiResponse(ParkingResponse r) {
        if (r == null) return null;
        ParkingRmiResponse rmi = new ParkingRmiResponse();
        rmi.setId(r.getId());
        rmi.setNom(r.getNom());
        rmi.setAdresse(r.getAdresse());
        rmi.setNbPlacesDisponibles(r.getNbPlacesDisponibles());
        rmi.setCapaciteTotale(r.getCapaciteTotale());
        rmi.setUrlParking(r.getUrlParking());
        rmi.setLocalisationParking(r.getLocalisationParking());
        rmi.setLogoParking(r.getLogoParking());
        rmi.setTauxOccupation(r.getTauxOccupation());
        rmi.setAdminParkingId(r.getAdminParkingId());
        rmi.setAdminParkingNom(r.getAdminParkingNom());
        return rmi;
    }
}
