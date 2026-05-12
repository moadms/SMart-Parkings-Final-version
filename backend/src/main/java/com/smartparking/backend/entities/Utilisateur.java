package com.smartparking.backend.entities;

import jakarta.persistence.*;
import lombok.Data;
import org.hibernate.annotations.Cache;
import org.hibernate.annotations.CacheConcurrencyStrategy;

@Data
@Entity
@Table(name = "utilisateurs")
@Inheritance(strategy = InheritanceType.JOINED)
@Cacheable
@Cache(usage = CacheConcurrencyStrategy.READ_WRITE, region = "utilisateurs")
public abstract class Utilisateur {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false, length = 100)
    private String nom;

    @Column(nullable = false, length = 100)
    private String prenom;

    @Column(name = "num_de_telephone", length = 20)
    private String numDeTelephone;

    @Column(unique = true, nullable = false, length = 255)
    private String email;

    @Column(length = 50, unique = true)
    private String cin;

    @Column(nullable = false)
    private String motDePasse;

    @Column(nullable = false, length = 50)
    private String role;
}