package com.smartparking.backend.entities;

import jakarta.persistence.*;
import lombok.Data;
import org.hibernate.annotations.Cache;
import org.hibernate.annotations.CacheConcurrencyStrategy;
import org.hibernate.annotations.BatchSize;
import java.util.List;

@Data
@Entity
@Table(name = "parkings")
@Cacheable
@Cache(usage = CacheConcurrencyStrategy.READ_WRITE, region = "parkings")
@BatchSize(size = 10)
public class Parking {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false, length = 255)
    private String nom;

    @Column(columnDefinition = "TEXT")
    private String adresse;

    @Column(name = "nb_places_disponibles")
    private Integer nbPlacesDisponibles;

    @Column(name = "capacite_totale")
    private Integer capaciteTotale;

    @Column(name = "url_parking", length = 500)
    private String urlParking;

    @Column(name = "localisation_parking", length = 255)
    private String localisationParking;

    @Column(name = "logo_parking", length = 500)
    private String logoParking;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "admin_parking_id")
    private AdminParking adminParking;

    @OneToOne(fetch = FetchType.LAZY, cascade = CascadeType.ALL)
    @JoinColumn(name = "plan_id")
    private Plan plan;

    @OneToMany(mappedBy = "parking", cascade = CascadeType.ALL, fetch = FetchType.LAZY)
    @Cache(usage = CacheConcurrencyStrategy.READ_WRITE, region = "places")
    private List<Place> places;

    @OneToMany(mappedBy = "parking", cascade = CascadeType.ALL, fetch = FetchType.LAZY)
    private List<Image> images;

    @OneToMany(mappedBy = "parking", cascade = CascadeType.ALL, fetch = FetchType.LAZY)
    @Cache(usage = CacheConcurrencyStrategy.READ_WRITE, region = "tarifs")
    private List<Tarif> tarifs;
}