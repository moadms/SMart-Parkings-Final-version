package com.smartparking.backend.entities;

import jakarta.persistence.*;
import lombok.Data;
import lombok.EqualsAndHashCode;
import java.util.List;

@Data
@EqualsAndHashCode(callSuper = true)
@Entity
@Table(name = "conducteurs")
@PrimaryKeyJoinColumn(name = "utilisateur_id")
public class Conducteur extends Utilisateur {

    private String numPermis;

    @OneToMany(mappedBy = "conducteur", cascade = CascadeType.ALL)
    private List<Vehicule> vehicules;

    @OneToMany(mappedBy = "conducteur", cascade = CascadeType.ALL)
    private List<Reservation> reservations;
}