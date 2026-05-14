package com.smartparking.backend.entities;

import jakarta.persistence.*;
import lombok.Data;
import java.util.List;

@Data
@Entity
@Table(name = "places")
public class Place {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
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

    @ManyToOne
    @JoinColumn(name = "parking_id")
    private Parking parking;

    @OneToMany(mappedBy = "place", cascade = CascadeType.ALL)
    private List<Reservation> reservations;

    @OneToMany(mappedBy = "place", cascade = CascadeType.ALL)
    private List<DetectionIA> detections;
}