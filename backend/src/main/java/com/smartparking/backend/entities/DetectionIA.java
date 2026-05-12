package com.smartparking.backend.entities;

import jakarta.persistence.*;
import lombok.Data;
import java.time.LocalDateTime;

@Data
@Entity
@Table(name = "detections_ia")
public class DetectionIA {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne
    @JoinColumn(name = "parking_id", nullable = false)
    private Parking parking;

    @ManyToOne
    @JoinColumn(name = "place_id", nullable = false)
    private Place place;

    // 1 = OCCUPEE, 0 = LIBRE
    @Column(nullable = false)
    private Integer etat;

    // LIBRE ou OCCUPEE
    @Column(nullable = false)
    private String statutDetecte;

    // Niveau de confiance du modèle IA (0.0 à 1.0)
    private Double confidence;

    // Date et heure de la détection
    @Column(nullable = false)
    private LocalDateTime dateDetection;

    // Adresse IP du Raspberry Pi
    private String ipRaspberry;

    // Identifiant de la caméra
    private String idCamera;

    // URL de l'image capturée (optionnel)
    private String urlImage;
}