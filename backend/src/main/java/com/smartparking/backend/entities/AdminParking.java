package com.smartparking.backend.entities;

import jakarta.persistence.*;
import lombok.Data;
import lombok.EqualsAndHashCode;
import java.util.List;

@Data
@EqualsAndHashCode(callSuper = true)
@Entity
@Table(name = "admin_parkings")
@PrimaryKeyJoinColumn(name = "utilisateur_id")
public class AdminParking extends Utilisateur {

    @Column(nullable = false)
    private boolean active;

    @OneToMany(mappedBy = "adminParking", cascade = CascadeType.ALL)
    private List<Parking> parkings;
}