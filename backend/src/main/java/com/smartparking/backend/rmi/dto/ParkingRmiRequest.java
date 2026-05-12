package com.smartparking.backend.rmi.dto;

import lombok.Data;
import java.io.Serializable;

@Data
public class ParkingRmiRequest implements Serializable {

    private static final long serialVersionUID = 1L;

    private String nom;
    private String adresse;
    private Integer capaciteTotale;
    private String urlParking;
    private String localisationParking;
    private String logoParking;
    private Long adminParkingId;
}
