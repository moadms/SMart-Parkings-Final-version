package com.smartparking.backend.soap.dto;

import jakarta.xml.bind.annotation.XmlAccessType;
import jakarta.xml.bind.annotation.XmlAccessorType;
import jakarta.xml.bind.annotation.XmlRootElement;
import lombok.Data;


@Data
@XmlRootElement(name = "ParkingSoapRequest")
@XmlAccessorType(XmlAccessType.FIELD)
public class ParkingSoapRequest {

    private String  nom;
    private String  adresse;
    private Integer capaciteTotale;
    private String  urlParking;
    private String  localisationParking;
    private String  logoParking;
    private Long    adminParkingId;
}
