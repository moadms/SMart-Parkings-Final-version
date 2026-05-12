package com.smartparking.backend.dto.request;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import lombok.Data;

@Data
public class PlaceRequest {

    @NotBlank(message = "Numéro de place obligatoire")
    private String numero;

    @NotBlank(message = "Type obligatoire")
    private String type;

    @NotBlank(message = "Statut obligatoire")
    private String statut;

    private String bloc;
    private Double reduction;

    private Double posX;
    private Double posY;
    private Double posW;
    private Double posH;
    private Double posR;

    private Long id; // Optionnel pour le batch

    @NotNull(message = "Parking obligatoire")
    private Long parkingId;
}