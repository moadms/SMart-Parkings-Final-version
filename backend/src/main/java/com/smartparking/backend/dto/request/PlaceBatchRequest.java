package com.smartparking.backend.dto.request;

import lombok.Data;
import java.util.List;

@Data
public class PlaceBatchRequest {
    private Long parkingId;
    private String bloc;
    private List<PlaceRequest> places;
}
