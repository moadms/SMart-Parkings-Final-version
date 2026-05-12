package com.smartparking.backend.dto.response;

import lombok.Data;
import java.time.LocalDateTime;
import java.util.List;

@Data
public class DetectionResponse {

    private String status;
    private String message;
    private Long parkingId;
    private String parkingNom;
    private LocalDateTime timestamp;
    private List<DetectionPlaceResult> resultats;

    @Data
    public static class DetectionPlaceResult {
        private Long placeId;
        private String placeNumero;
        private Integer etat;
        private String statutDetecte;
        private Double confidence;
        private String ancienStatut;
        private Boolean changed;
    }
}