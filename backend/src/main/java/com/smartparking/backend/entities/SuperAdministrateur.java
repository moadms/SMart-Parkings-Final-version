package com.smartparking.backend.entities;

import jakarta.persistence.*;
import lombok.Data;
import lombok.EqualsAndHashCode;

@Data
@EqualsAndHashCode(callSuper = true)
@Entity
@Table(name = "super_administrateurs")
@PrimaryKeyJoinColumn(name = "utilisateur_id")
public class SuperAdministrateur extends Utilisateur {
}