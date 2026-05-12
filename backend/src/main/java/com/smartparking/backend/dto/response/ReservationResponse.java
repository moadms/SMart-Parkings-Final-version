package com.smartparking.backend.dto.response;

import lombok.Data;
import java.time.LocalDateTime;

@Data
public class ReservationResponse {
    private Long id;
    private LocalDateTime dateDebut;
    private LocalDateTime dateFin;
    private String statut;
    private Double montantTotal;
    private Long conducteurId;
    private String conducteurNom;
    private Long placeId;
    private String placeNumero;
    private String parkingNom;
    private Long vehiculeId;
    private String vehiculeMatricule;
}