package com.smartparking.backend.dto.request;

import jakarta.validation.constraints.Future;
import jakarta.validation.constraints.NotNull;
import lombok.Data;
import java.time.LocalDateTime;

@Data
public class ReservationRequest {

    @NotNull(message = "Date début obligatoire")
    @Future(message = "La date de début doit être dans le futur")
    private LocalDateTime dateDebut;

    @NotNull(message = "Date fin obligatoire")
    @Future(message = "La date de fin doit être dans le futur")
    private LocalDateTime dateFin;

    @NotNull(message = "Place obligatoire")
    private Long placeId;

    @NotNull(message = "Véhicule obligatoire")
    private Long vehiculeId;

    @NotNull(message = "Conducteur obligatoire")
    private Long conducteurId;
}