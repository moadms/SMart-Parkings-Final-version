// service/impl/ImageServiceImpl.java
package com.smartparking.backend.service.impl;

import com.smartparking.backend.dto.request.ImageRequest;
import com.smartparking.backend.dto.response.ImageResponse;
import com.smartparking.backend.entities.Image;
import com.smartparking.backend.entities.Parking;
import com.smartparking.backend.exception.ResourceNotFoundException;
import com.smartparking.backend.repository.ImageRepository;
import com.smartparking.backend.repository.ParkingRepository;
import com.smartparking.backend.service.interfaces.IFileStorageService;
import com.smartparking.backend.service.interfaces.IImageService;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.time.LocalDate;
import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class ImageService implements IImageService {

    private final ImageRepository imageRepository;
    private final ParkingRepository parkingRepository;
    private final FileStorageService fileStorageService;

    @Override
    public ImageResponse create(ImageRequest request) {
        Parking parking = parkingRepository.findById(request.getParkingId())
                .orElseThrow(() -> new ResourceNotFoundException("Parking non trouvé avec id: " + request.getParkingId()));

        // Uploader le fichier
        String imageUrl = fileStorageService.uploadImage(request.getFile(), "parkings");

        Image image = new Image();
        image.setUrl(imageUrl);
        image.setDescription(request.getDescription());
        image.setDateAjout(LocalDate.now());
        image.setParking(parking);

        return toResponse(imageRepository.save(image));
    }

    @Override
    public ImageResponse getById(Long id) {
        Image image = imageRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Image non trouvée avec id: " + id));
        return toResponse(image);
    }

    @Override
    public List<ImageResponse> getByParkingId(Long parkingId) {
        return imageRepository.findByParkingId(parkingId)
                .stream().map(this::toResponse).collect(Collectors.toList());
    }

    @Override
    public ImageResponse update(Long id, ImageRequest request) {
        Image image = imageRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Image non trouvée avec id: " + id));

        // Si un nouveau fichier est fourni
        if (request.getFile() != null && !request.getFile().isEmpty()) {
            // Supprimer l'ancienne image
            fileStorageService.deleteImage(image.getUrl());
            // Uploader la nouvelle
            String newImageUrl = fileStorageService.uploadImage(request.getFile(), "parkings");
            image.setUrl(newImageUrl);
        }

        image.setDescription(request.getDescription());

        if (request.getParkingId() != null) {
            Parking parking = parkingRepository.findById(request.getParkingId())
                    .orElseThrow(() -> new ResourceNotFoundException("Parking non trouvé avec id: " + request.getParkingId()));
            image.setParking(parking);
        }

        return toResponse(imageRepository.save(image));
    }

    @Override
    public void delete(Long id) {
        Image image = imageRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Image non trouvée avec id: " + id));

        // Supprimer le fichier physique
        fileStorageService.deleteImage(image.getUrl());
        // Supprimer l'enregistrement DB
        imageRepository.deleteById(id);
    }

    private ImageResponse toResponse(Image image) {
        ImageResponse response = new ImageResponse();
        response.setId(image.getId());
        response.setUrl(image.getUrl());
        response.setDescription(image.getDescription());
        response.setDateAjout(image.getDateAjout());
        if (image.getParking() != null) {
            response.setParkingId(image.getParking().getId());
            response.setParkingNom(image.getParking().getNom());
        }
        return response;
    }
}