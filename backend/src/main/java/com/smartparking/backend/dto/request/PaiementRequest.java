package com.smartparking.backend.dto.request;

import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import lombok.Data;

@Data
public class PaiementRequest {

    @NotNull(message = "Montant obligatoire")
    @Min(value = 0, message = "Montant doit être positif")
    private Double montant;

    @NotBlank(message = "Méthode de paiement obligatoire")
    private String methodePaiement;

    @NotNull(message = "Réservation obligatoire")
    private Long reservationId;
}