package com.smartparking.backend.dto.response;

import lombok.Data;

@Data
public class TarifResponse {
    private Long id;
    private Double prixHeure;
    private Double prixJour;
    private Double prixMois;
    private String typeVehicule;
    private Double reduction;
    private Long parkingId;
    private String parkingNom;
}