// service/impl/FileStorageServiceImpl.java
package com.smartparking.backend.service.impl;

import com.smartparking.backend.service.interfaces.IFileStorageService;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.util.UUID;

@Slf4j
@Service
public class FileStorageService implements IFileStorageService {

    @Value("${file.upload-dir}")
    private String uploadDir;

    @Value("${file.max-size}")
    private long maxFileSize;

    @Value("${file.allowed-types}")
    private String allowedTypes;

    @Override
    public String uploadImage(MultipartFile file, String folder) {
        try {
            // Validation
            if (file.isEmpty())
                throw new RuntimeException("Le fichier est vide");

            if (file.getSize() > maxFileSize)
                throw new RuntimeException("Le fichier dépasse la taille maximale autorisée");

            if (!isValidImage(file))
                throw new RuntimeException("Type de fichier non autorisé");

            // Créer les dossiers s'ils n'existent pas
            Path uploadPath = Paths.get(uploadDir, folder);
            Files.createDirectories(uploadPath);

            // Générer un nom unique pour le fichier
            String originalName = file.getOriginalFilename();
            String fileExtension = originalName.substring(originalName.lastIndexOf("."));
            String uniqueFileName = UUID.randomUUID().toString() + fileExtension;

            // Sauvegarder le fichier
            Path filePath = uploadPath.resolve(uniqueFileName);
            Files.write(filePath, file.getBytes());

            // Retourner l'URL relative
            return "/images/" + folder + "/" + uniqueFileName;

        } catch (IOException e) {
            log.error("Erreur lors du téléchargement du fichier: " + e.getMessage());
            throw new RuntimeException("Erreur lors du téléchargement: " + e.getMessage());
        }
    }

    @Override
    public void deleteImage(String imagePath) {
        try {
            if (imagePath == null || imagePath.isEmpty())
                return;

            // Convertir l'URL relative en chemin absolu
            String relativePath = imagePath.replace("/images/", "");
            Path filePath = Paths.get(uploadDir, relativePath);

            if (Files.exists(filePath)) {
                Files.delete(filePath);
                log.info("Image supprimée: " + filePath);
            }
        } catch (IOException e) {
            log.error("Erreur lors de la suppression de l'image: " + e.getMessage());
        }
    }

    @Override
    public boolean isValidImage(MultipartFile file) {
        String contentType = file.getContentType();
        String[] allowed = allowedTypes.split(",");

        for (String type : allowed) {
            if (type.trim().equals(contentType)) {
                return true;
            }
        }
        return false;
    }
}
