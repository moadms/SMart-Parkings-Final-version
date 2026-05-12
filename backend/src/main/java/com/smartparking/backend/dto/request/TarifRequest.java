package com.smartparking.backend.dto.request;

import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import lombok.Data;

@Data
public class TarifRequest {

    @NotNull(message = "Prix heure obligatoire")
    @Min(value = 0, message = "Prix doit être positif")
    private Double prixHeure;

    @NotNull(message = "Prix jour obligatoire")
    @Min(value = 0, message = "Prix doit être positif")
    private Double prixJour;

    @NotNull(message = "Prix mois obligatoire")
    @Min(value = 0, message = "Prix doit être positif")
    private Double prixMois;

    @NotBlank(message = "Type véhicule obligatoire")
    private String typeVehicule;

    private Double reduction;

    @NotNull(message = "Parking obligatoire")
    private Long parkingId;
}