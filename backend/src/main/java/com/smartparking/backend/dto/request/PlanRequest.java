// dto/request/PlanRequest.java
package com.smartparking.backend.dto.request;

import lombok.Data;

@Data
public class PlanRequest {
    private Double longueur;
    private Double largeur;
    private Integer nbEntrees;
    private Integer nbEtage;
    private Long parkingId; // pour lier au parking
}