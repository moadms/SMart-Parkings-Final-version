package com.smartparking.backend.soap.impl;

import com.smartparking.backend.dto.request.ParkingRequest;
import com.smartparking.backend.dto.response.ParkingResponse;
import com.smartparking.backend.service.interfaces.IParkingService;
import com.smartparking.backend.soap.IParkingWebService;
import com.smartparking.backend.soap.dto.ParkingSoapRequest;
import com.smartparking.backend.soap.dto.ParkingSoapResponse;
import jakarta.jws.WebService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.stream.Collectors;

/**
 * SIB — Service Implementation Bean SOAP pour le Parking.
 *
 * Détecté automatiquement par SimpleJaxWsServiceExporter grâce à :
 *   - @Service  → bean Spring
 *   - @WebService → endpoint JAX-WS
 *
 * Publié sur : http://localhost:9090/ParkingWebService
 * WSDL auto  : http://localhost:9090/ParkingWebService?wsdl
 *
 * Toute la logique métier est déléguée à IParkingService.
 */
@Service
@WebService(
    serviceName       = "ParkingWebService",
    portName          = "ParkingWebServicePort",
    endpointInterface = "com.smartparking.backend.soap.IParkingWebService",
    targetNamespace   = "http://soap.smartparking.com/"
)
public class ParkingWebServiceImpl implements IParkingWebService {

    @Autowired
    private IParkingService parkingService;

    // ─── creer ────────────────────────────────────────────
    @Override
    public ParkingSoapResponse creerParking(ParkingSoapRequest request) {
        return toSoap(parkingService.creer(toRequest(request)));
    }

    // ─── listerTous ───────────────────────────────────────
    @Override
    public List<ParkingSoapResponse> listerTous() {
        return parkingService.listerTous()
                .stream()
                .map(this::toSoap)
                .collect(Collectors.toList());
    }

    // ─── trouverParId ─────────────────────────────────────
    @Override
    public ParkingSoapResponse trouverParId(Long id) {
        return toSoap(parkingService.trouverParId(id));
    }

    // ─── listerDisponibles ────────────────────────────────
    @Override
    public List<ParkingSoapResponse> listerDisponibles() {
        return parkingService.listerDisponibles()
                .stream()
                .map(this::toSoap)
                .collect(Collectors.toList());
    }

    // ─── rechercherParNom ─────────────────────────────────
    @Override
    public List<ParkingSoapResponse> rechercherParNom(String nom) {
        return parkingService.rechercherParNom(nom)
                .stream()
                .map(this::toSoap)
                .collect(Collectors.toList());
    }

    // ─── modifier ─────────────────────────────────────────
    @Override
    public ParkingSoapResponse modifierParking(Long id, ParkingSoapRequest request) {
        return toSoap(parkingService.modifier(id, toRequest(request)));
    }

    // ─── supprimer ────────────────────────────────────────
    @Override
    public String supprimerParking(Long id) {
        parkingService.supprimer(id);
        return "Parking id=" + id + " supprimé avec succès.";
    }

    // ─── Mapper ParkingResponse → ParkingSoapResponse ─────
    private ParkingSoapResponse toSoap(ParkingResponse r) {
        ParkingSoapResponse s = new ParkingSoapResponse();
        s.setId(r.getId());
        s.setNom(r.getNom());
        s.setAdresse(r.getAdresse());
        s.setNbPlacesDisponibles(r.getNbPlacesDisponibles());
        s.setCapaciteTotale(r.getCapaciteTotale());
        s.setUrlParking(r.getUrlParking());
        s.setLocalisationParking(r.getLocalisationParking());
        s.setLogoParking(r.getLogoParking());
        s.setTauxOccupation(r.getTauxOccupation());
        s.setAdminParkingId(r.getAdminParkingId());
        s.setAdminParkingNom(r.getAdminParkingNom());
        return s;
    }

    // ─── Mapper ParkingSoapRequest → ParkingRequest ───────
    private ParkingRequest toRequest(ParkingSoapRequest req) {
        ParkingRequest r = new ParkingRequest();
        r.setNom(req.getNom());
        r.setAdresse(req.getAdresse());
        r.setCapaciteTotale(req.getCapaciteTotale());
        r.setUrlParking(req.getUrlParking());
        r.setLocalisationParking(req.getLocalisationParking());
        r.setLogoParking(req.getLogoParking());
        r.setAdminParkingId(req.getAdminParkingId());
        return r;
    }
}
