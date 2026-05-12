package com.smartparking.backend.dto.response;

import lombok.Data;
import java.time.LocalDateTime;

@Data
public class PaiementResponse {
    private Long id;
    private Double montant;
    private LocalDateTime datePaiement;
    private String methodePaiement;
    private String statut;
    private Long reservationId;
}