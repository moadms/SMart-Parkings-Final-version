package com.smartparking.backend.dto.request;

import jakarta.validation.constraints.Future;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import lombok.Data;
import java.time.LocalDate;

@Data
public class AbonnementRequest {

    @NotNull(message = "Date début obligatoire")
    private LocalDate dateDebut;

    @NotNull(message = "Date fin obligatoire")
    @Future(message = "La date de fin doit être dans le futur")
    private LocalDate dateFin;

    @NotBlank(message = "Type obligatoire")
    private String type;

    @NotNull(message = "Prix obligatoire")
    private Double prix;

    @NotNull(message = "Véhicule obligatoire")
    private Long vehiculeId;

    @NotNull(message = "Parking obligatoire")
    private Long parkingId;
}