// dto/request/ImageRequest.java
package com.smartparking.backend.dto.request;

import lombok.Data;
import org.springframework.web.multipart.MultipartFile;
import java.time.LocalDate;

@Data
public class ImageRequest {
    private MultipartFile file;
    private String description;
    private Long parkingId;
}
