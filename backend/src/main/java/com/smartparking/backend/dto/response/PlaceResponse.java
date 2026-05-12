package com.smartparking.backend.dto.response;

import lombok.Data;

@Data
public class PlaceResponse {
    private Long id;
    private String numero;
    private String type;
    private String statut;
    private String bloc;
    private Double reduction;
    private Double posX;
    private Double posY;
    private Double posW;
    private Double posH;
    private Double posR;
    private Long parkingId;
    private String parkingNom;
}