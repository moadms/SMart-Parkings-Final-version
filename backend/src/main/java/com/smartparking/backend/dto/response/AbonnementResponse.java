package com.smartparking.backend.dto.response;

import lombok.Data;
import java.time.LocalDate;

@Data
public class AbonnementResponse {
    private Long id;
    private LocalDate dateDebut;
    private LocalDate dateFin;
    private String type;
    private Double prix;
    private String statut;
    private Long vehiculeId;
    private String vehiculeMatricule;
    private Long parkingId;
    private String parkingNom;
}