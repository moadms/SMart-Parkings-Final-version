package com.smartparking.backend.dto.response;
import lombok.Data;
@Data
public class VehiculeResponse {
    private Long id;
    private String matricule;
    private String type;
    private Long conducteurId;
    private String conducteurNom;
}
