// service/interfaces/FileStorageService.java
package com.smartparking.backend.service.interfaces;

import org.springframework.web.multipart.MultipartFile;

public interface IFileStorageService {
    String uploadImage(MultipartFile file, String folder);
    void deleteImage(String imagePath);
    boolean isValidImage(MultipartFile file);
}
