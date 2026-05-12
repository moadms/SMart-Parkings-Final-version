package com.smartparking.backend.entities;

import jakarta.persistence.*;
import lombok.Data;
import java.time.LocalDate;

@Data
@Entity
@Table(name = "images_plan")
public class ImagePlan {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    private String url;
    private String description;
    private Integer etage;
    private LocalDate dateAjout;

    @ManyToOne
    @JoinColumn(name = "plan_id")
    private Plan plan;
}