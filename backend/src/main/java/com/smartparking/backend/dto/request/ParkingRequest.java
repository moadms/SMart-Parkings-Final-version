package com.smartparking.backend.dto.request;

import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import lombok.Data;

@Data
public class ParkingRequest {

    @NotBlank(message = "Nom obligatoire")
    private String nom;

    @NotBlank(message = "Adresse obligatoire")
    private String adresse;

    @NotNull(message = "Capacité totale obligatoire")
    @Min(value = 1, message = "Capacité minimum 1")
    private Integer capaciteTotale;

    private String urlParking;
    private String localisationParking;
    private String logoParking;
    private Integer nbEtages;
    private Integer nbEntrees;

    @NotNull(message = "Admin parking obligatoire")
    private Long adminParkingId;
}