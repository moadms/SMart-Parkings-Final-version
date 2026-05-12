package com.smartparking.backend.service.interfaces;

import com.smartparking.backend.dto.request.ImageRequest;
import com.smartparking.backend.dto.response.ImageResponse;

import java.util.List;

public interface IImageService {
    ImageResponse create(ImageRequest request);
    ImageResponse getById(Long id);
    List<ImageResponse> getByParkingId(Long parkingId);
    ImageResponse update(Long id, ImageRequest request);
    void delete(Long id);
}