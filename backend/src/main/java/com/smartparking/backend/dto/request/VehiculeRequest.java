package com.smartparking.backend.dto.request;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import lombok.Data;

@Data
public class VehiculeRequest {

    @NotBlank(message = "Matricule obligatoire")
    private String matricule;

    @NotBlank(message = "Type obligatoire")
    private String type;

    @NotNull(message = "Conducteur obligatoire")
    private Long conducteurId;
}