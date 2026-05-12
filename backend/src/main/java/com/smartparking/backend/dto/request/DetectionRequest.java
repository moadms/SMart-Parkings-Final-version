package com.smartparking.backend.dto.request;

import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotNull;
import lombok.Data;
import java.util.List;

@Data
public class DetectionRequest {

    @NotNull(message = "parkingId obligatoire")
    private Long parkingId;

    // Liste des détections pour plusieurs places
    @NotNull(message = "détections obligatoires")
    private List<DetectionPlaceRequest> detections;

    private String ipRaspberry;
    private String idCamera;

    @Data
    public static class DetectionPlaceRequest {

        @NotNull(message = "placeId obligatoire")
        private Long placeId;

        // 0 = LIBRE, 1 = OCCUPEE
        @NotNull(message = "état obligatoire")
        @Min(value = 0, message = "état minimum 0")
        @Max(value = 1, message = "état maximum 1")
        private Integer etat;

        // Niveau de confiance 0.0 à 1.0
        private Double confidence;

        private String urlImage;
    }
}