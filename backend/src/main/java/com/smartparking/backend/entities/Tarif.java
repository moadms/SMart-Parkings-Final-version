package com.smartparking.backend.entities;

import jakarta.persistence.*;
import lombok.Data;

@Data
@Entity
@Table(name = "tarifs")
public class Tarif {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    private Double prixHeure;
    private Double prixJour;
    private Double prixMois;
    private String typeVehicule;
    private Double reduction;

    @ManyToOne
    @JoinColumn(name = "parking_id")
    private Parking parking;
}