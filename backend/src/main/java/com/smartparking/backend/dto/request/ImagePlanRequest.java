// dto/request/ImagePlanRequest.java
package com.smartparking.backend.dto.request;

import lombok.Data;
import org.springframework.web.multipart.MultipartFile;
import java.time.LocalDate;

@Data
public class ImagePlanRequest {
    private MultipartFile file;
    private String description;
    private Integer etage;
    private Long planId;
}
