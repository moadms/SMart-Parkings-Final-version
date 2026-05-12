package com.smartparking.backend.rmi.dto;

import lombok.Data;
import java.io.Serializable;


@Data
public class ParkingRmiResponse implements Serializable {

    private static final long serialVersionUID = 1L;

    private Long id;
    private String nom;
    private String adresse;
    private Integer nbPlacesDisponibles;
    private Integer capaciteTotale;
    private String urlParking;
    private String localisationParking;
    private String logoParking;
    private Double tauxOccupation;
    private Long adminParkingId;
    private String adminParkingNom;
}
