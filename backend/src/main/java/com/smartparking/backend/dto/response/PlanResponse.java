// dto/response/PlanResponse.java
package com.smartparking.backend.dto.response;

import lombok.Data;
import java.util.List;

@Data
public class PlanResponse {
    private Long id;
    private Double longueur;
    private Double largeur;
    private Integer nbEntrees;
    private Integer nbEtage;
    private Long parkingId;
    private String parkingNom;
    private List<ImagePlanResponse> imagesPlan;
}
