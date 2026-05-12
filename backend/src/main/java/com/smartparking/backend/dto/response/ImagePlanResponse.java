package com.smartparking.backend.dto.response;

import lombok.Data;
import java.time.LocalDate;

@Data
public class ImagePlanResponse {
    private Long id;
    private String url;
    private String description;
    private Integer etage;
    private LocalDate dateAjout;
    private Long planId;
    private boolean estImageEtage;
    private String descriptionCourte;
}
