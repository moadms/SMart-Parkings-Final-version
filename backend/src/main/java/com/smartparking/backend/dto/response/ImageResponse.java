package com.smartparking.backend.dto.response;

import lombok.Data;
import java.time.LocalDate;

@Data
public class ImageResponse {
    private Long id;
    private String url;
    private String description;
    private LocalDate dateAjout;
    private Long parkingId;
    private String parkingNom;
}
