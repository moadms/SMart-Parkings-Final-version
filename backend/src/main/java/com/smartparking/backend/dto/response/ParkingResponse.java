package com.smartparking.backend.dto.response;

import lombok.Data;

@Data
public class ParkingResponse {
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
    private Long planId;
    private Integer nbEtages;
    private Integer nbEntrees;
    private java.util.List<String> imageUrls;
}