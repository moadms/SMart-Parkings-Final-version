package com.smartparking.backend.dto.response;

import lombok.Data;
import java.time.LocalDateTime;

@Data
public class NotificationResponse {
    private Long id;
    private String message;
    private String objet;
    private LocalDateTime dateEnvoi;
    private String type;
    private Boolean lue;
    private Long destinataireId;
}