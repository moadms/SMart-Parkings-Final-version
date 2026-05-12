package com.smartparking.backend.entities;

import jakarta.persistence.*;
import lombok.Data;
import java.time.LocalDateTime;

@Data
@Entity
@Table(name = "paiements")
public class Paiement {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    private Double montant;
    private LocalDateTime datePaiement;
    private String methodePaiement;
    private String statut;

    @OneToOne
    @JoinColumn(name = "reservation_id")
    private Reservation reservation;
}