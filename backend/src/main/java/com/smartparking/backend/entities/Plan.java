package com.smartparking.backend.entities;

import jakarta.persistence.*;
import lombok.Data;
import lombok.ToString;
import java.util.List;

@Data
@Entity
@Table(name = "plans")
public class Plan {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    private Double longueur;
    private Double largeur;
    private Integer nbEntrees;
    private Integer nbEtage;

    @ToString.Exclude
    @OneToOne(mappedBy = "plan")
    private Parking parking;

    @OneToMany(mappedBy = "plan", cascade = CascadeType.ALL)
    private List<ImagePlan> imagesPlan;
}