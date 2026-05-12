package com.smartparking.backend.soap;

import com.smartparking.backend.soap.dto.ParkingSoapRequest;
import com.smartparking.backend.soap.dto.ParkingSoapResponse;
import jakarta.jws.WebMethod;
import jakarta.jws.WebParam;
import jakarta.jws.WebService;

import java.util.List;

/**
 * SEI — Service Endpoint Interface SOAP pour le Parking.
 * Basé sur IParkingService (creer, listerTous, trouverParId,
 * listerDisponibles, rechercherParNom, modifier, supprimer).
 */
@WebService(name = "IParkingWebService",
            targetNamespace = "http://soap.smartparking.com/")
public interface IParkingWebService {

    @WebMethod(operationName = "creerParking")
    ParkingSoapResponse creerParking(
            @WebParam(name = "request") ParkingSoapRequest request);

    @WebMethod(operationName = "listerTous")
    List<ParkingSoapResponse> listerTous();

    @WebMethod(operationName = "trouverParId")
    ParkingSoapResponse trouverParId(
            @WebParam(name = "id") Long id);

    @WebMethod(operationName = "listerDisponibles")
    List<ParkingSoapResponse> listerDisponibles();

    @WebMethod(operationName = "rechercherParNom")
    List<ParkingSoapResponse> rechercherParNom(
            @WebParam(name = "nom") String nom);

    @WebMethod(operationName = "modifierParking")
    ParkingSoapResponse modifierParking(
            @WebParam(name = "id") Long id,
            @WebParam(name = "request") ParkingSoapRequest request);

    @WebMethod(operationName = "supprimerParking")
    String supprimerParking(
            @WebParam(name = "id") Long id);
}
