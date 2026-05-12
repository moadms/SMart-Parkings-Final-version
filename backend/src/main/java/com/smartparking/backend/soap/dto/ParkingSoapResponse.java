package com.smartparking.backend.soap.dto;

import jakarta.xml.bind.annotation.XmlAccessType;
import jakarta.xml.bind.annotation.XmlAccessorType;
import jakarta.xml.bind.annotation.XmlRootElement;
import lombok.Data;


@Data
@XmlRootElement(name = "ParkingSoapResponse")
@XmlAccessorType(XmlAccessType.FIELD)
public class ParkingSoapResponse {

    private Long    id;
    private String  nom;
    private String  adresse;
    private Integer nbPlacesDisponibles;
    private Integer capaciteTotale;
    private String  urlParking;
    private String  localisationParking;
    private String  logoParking;
    private Double  tauxOccupation;
    private Long    adminParkingId;
    private String  adminParkingNom;
}
