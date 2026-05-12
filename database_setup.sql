-- =====================================================
-- Smart Parking System - Database Setup Script
-- =====================================================
-- Drop and recreate database with all necessary data
-- =====================================================

-- Drop existing database if it exists
DROP DATABASE IF EXISTS smart_parking_db;

-- Create new database
CREATE DATABASE smart_parking_db 
CHARACTER SET utf8mb4 
COLLATE utf8mb4_unicode_ci;

-- Use the database
USE smart_parking_db;

-- =====================================================
-- Create Tables
-- =====================================================

-- Users table (base table for all user types)
CREATE TABLE utilisateurs (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    nom VARCHAR(100) NOT NULL,
    prenom VARCHAR(100) NOT NULL,
    num_de_telephone VARCHAR(20),
    email VARCHAR(255) UNIQUE NOT NULL,
    cin VARCHAR(50) UNIQUE,
    mot_de_passe VARCHAR(255) NOT NULL,
    role VARCHAR(50) NOT NULL
);

-- Super Administrateurs table
CREATE TABLE super_administrateurs (
    utilisateur_id BIGINT PRIMARY KEY,
    FOREIGN KEY (utilisateur_id) REFERENCES utilisateurs(id)
);

-- Admin Parking table
CREATE TABLE admin_parkings (
    utilisateur_id BIGINT PRIMARY KEY,
    FOREIGN KEY (utilisateur_id) REFERENCES utilisateurs(id)
);

-- Conducteurs table
CREATE TABLE conducteurs (
    utilisateur_id BIGINT PRIMARY KEY,
    num_permis VARCHAR(50),
    FOREIGN KEY (utilisateur_id) REFERENCES utilisateurs(id)
);

-- Parkings table
CREATE TABLE parkings (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    nom VARCHAR(255) NOT NULL,
    adresse TEXT,
    nb_places_disponibles INT DEFAULT 0,
    capacite_totale INT DEFAULT 0,
    url_parking VARCHAR(500),
    localisation_parking VARCHAR(255),
    logo_parking VARCHAR(500),
    admin_parking_id BIGINT,
    plan_id BIGINT,
    FOREIGN KEY (admin_parking_id) REFERENCES admin_parkings(utilisateur_id)
);

-- Plans table
CREATE TABLE plans (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    url_plan VARCHAR(500),
    parking_id BIGINT,
    FOREIGN KEY (parking_id) REFERENCES parkings(id)
);

-- Places table
CREATE TABLE places (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    numero VARCHAR(50) NOT NULL,
    type VARCHAR(50) DEFAULT 'standard',
    statut VARCHAR(50) DEFAULT 'LIBRE',
    bloc VARCHAR(50),
    reduction DECIMAL(5,2),
    parking_id BIGINT,
    FOREIGN KEY (parking_id) REFERENCES parkings(id)
);

-- Tarifs table
CREATE TABLE tarifs (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    prix_heure DECIMAL(10,2) NOT NULL,
    prix_jour DECIMAL(10,2),
    prix_mois DECIMAL(10,2),
    type_vehicule VARCHAR(50),
    parking_id BIGINT,
    FOREIGN KEY (parking_id) REFERENCES parkings(id)
);

-- Vehicules table
CREATE TABLE vehicules (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    matricule VARCHAR(50) UNIQUE NOT NULL,
    marque VARCHAR(100),
    modele VARCHAR(100),
    type_vehicule VARCHAR(50) DEFAULT 'standard',
    conducteur_id BIGINT,
    FOREIGN KEY (conducteur_id) REFERENCES conducteurs(utilisateur_id)
);

-- Reservations table
CREATE TABLE reservations (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    date_debut DATETIME NOT NULL,
    date_fin DATETIME NOT NULL,
    statut VARCHAR(50) DEFAULT 'EN_ATTENTE',
    montant_total DECIMAL(10,2),
    conducteur_id BIGINT,
    place_id BIGINT,
    vehicule_id BIGINT,
    FOREIGN KEY (conducteur_id) REFERENCES conducteurs(utilisateur_id),
    FOREIGN KEY (place_id) REFERENCES places(id),
    FOREIGN KEY (vehicule_id) REFERENCES vehicules(id)
);

-- Images table
CREATE TABLE images (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    url_image VARCHAR(500) NOT NULL,
    parking_id BIGINT,
    FOREIGN KEY (parking_id) REFERENCES parkings(id)
);

-- Images Plans table
CREATE TABLE images_plans (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    url_image_plan VARCHAR(500) NOT NULL,
    parking_id BIGINT,
    FOREIGN KEY (parking_id) REFERENCES parkings(id)
);

-- Detection IA table
CREATE TABLE detection_ia (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    etat INT NOT NULL,
    statut_detecte VARCHAR(50) NOT NULL,
    confidence DECIMAL(5,2),
    date_detection DATETIME DEFAULT CURRENT_TIMESTAMP,
    ip_raspberry VARCHAR(50),
    id_camera VARCHAR(50),
    url_image VARCHAR(500),
    parking_id BIGINT,
    place_id BIGINT,
    FOREIGN KEY (parking_id) REFERENCES parkings(id),
    FOREIGN KEY (place_id) REFERENCES places(id)
);

-- =====================================================
-- Insert Sample Data
-- =====================================================

-- Insert Super Admin (password: admin123)
INSERT INTO utilisateurs (nom, prenom, num_de_telephone, email, cin, mot_de_passe, role) VALUES
('Super', 'Admin', '0600000000', 'superadmin@smartparking.com', 'SA123456', '$2a$10$EblZqNptyYvcLm/VwDCVAuBjzZOI7khzdyGPBr08PpIi0na624b8.', 'SUPER_ADMIN');

INSERT INTO super_administrateurs (utilisateur_id) VALUES (1);

-- Insert Admin Parking (password: admin123)
INSERT INTO utilisateurs (nom, prenom, num_de_telephone, email, cin, mot_de_passe, role) VALUES
('Admin', 'Parking', '0600000001', 'admin@smartparking.com', 'AP123456', '$2a$10$EblZqNptyYvcLm/VwDCVAuBjzZOI7khzdyGPBr08PpIi0na624b8.', 'ADMIN_PARKING');

INSERT INTO admin_parkings (utilisateur_id) VALUES (2);

-- Insert Conducteur (password: user123)
INSERT INTO utilisateurs (nom, prenom, num_de_telephone, email, cin, mot_de_passe, role) VALUES
('Dupont', 'Jean', '0600000002', 'jean.dupont@email.com', 'CD123456', '$2a$10$EblZqNptyYvcLm/VwDCVAuBjzZOI7khzdyGPBr08PpIi0na624b8.', 'CONDUCTEUR');

INSERT INTO conducteurs (utilisateur_id, num_permis) VALUES (3, 'P123456789');

-- Insert another Conducteur (password: user123)
INSERT INTO utilisateurs (nom, prenom, num_de_telephone, email, cin, mot_de_passe, role) VALUES
('Martin', 'Sophie', '0600000003', 'sophie.martin@email.com', 'CM123457', '$2a$10$EblZqNptyYvcLm/VwDCVAuBjzZOI7khzdyGPBr08PpIi0na624b8.', 'CONDUCTEUR');

INSERT INTO conducteurs (utilisateur_id, num_permis) VALUES (4, 'P987654321');

-- Insert Parking
INSERT INTO parkings (nom, adresse, nb_places_disponibles, capacite_totale, url_parking, localisation_parking, admin_parking_id) VALUES
('Parking Central', '123 Avenue des Champs-Élysées, Paris', 20, 20, 'http://localhost:3000/parking-central', '48.8566° N, 2.3522° E', 2);

-- Insert Plan for Parking
INSERT INTO plans (url_plan, parking_id) VALUES
('/plans/parking-central-plan.png', 1);

-- Update parking with plan_id
UPDATE parkings SET plan_id = 1 WHERE id = 1;

-- Insert Places for Parking Central (20 places)
INSERT INTO places (numero, type, statut, bloc, parking_id) VALUES
('A1', 'standard', 'LIBRE', 'A', 1),
('A2', 'standard', 'LIBRE', 'A', 1),
('A3', 'standard', 'LIBRE', 'A', 1),
('A4', 'standard', 'LIBRE', 'A', 1),
('A5', 'standard', 'LIBRE', 'A', 1),
('B1', 'handicap', 'LIBRE', 'B', 1),
('B2', 'standard', 'LIBRE', 'B', 1),
('B3', 'standard', 'LIBRE', 'B', 1),
('B4', 'electrique', 'LIBRE', 'B', 1),
('B5', 'electrique', 'LIBRE', 'B', 1),
('C1', 'standard', 'LIBRE', 'C', 1),
('C2', 'standard', 'LIBRE', 'C', 1),
('C3', 'standard', 'LIBRE', 'C', 1),
('C4', 'vip', 'LIBRE', 'C', 1),
('C5', 'standard', 'LIBRE', 'C', 1),
('D1', 'moto', 'LIBRE', 'D', 1),
('D2', 'moto', 'LIBRE', 'D', 1),
('D3', 'standard', 'LIBRE', 'D', 1),
('D4', 'standard', 'LIBRE', 'D', 1),
('D5', 'standard', 'LIBRE', 'D', 1);

-- Insert Tarifs for Parking Central
INSERT INTO tarifs (prix_heure, prix_jour, prix_mois, type_vehicule, parking_id) VALUES
(5.00, 40.00, 800.00, 'standard', 1),
(8.00, 60.00, 1200.00, 'electrique', 1),
(3.00, 25.00, 500.00, 'moto', 1),
(10.00, 80.00, 1600.00, 'vip', 1),
(4.00, 30.00, 600.00, 'handicap', 1);

-- Insert Vehicles for Conducteurs
INSERT INTO vehicules (matricule, marque, modele, type_vehicule, conducteur_id) VALUES
('AB-123-CD', 'Renault', 'Clio', 'standard', 3),
('EF-456-GH', 'Tesla', 'Model 3', 'electrique', 3),
('IJ-789-KL', 'Yamaha', 'MT-07', 'moto', 4),
('MN-456-OP', 'Peugeot', '208', 'standard', 4);

-- Insert Sample Images
INSERT INTO images (url_image, parking_id) VALUES
('/images/parking-central-1.jpg', 1),
('/images/parking-central-2.jpg', 1),
('/images/parking-central-entrance.jpg', 1);

-- Insert Sample Plan Images
INSERT INTO images_plans (url_image_plan, parking_id) VALUES
('/plans/parking-central-etage-1.png', 1),
('/plans/parking-central-etage-2.png', 1);

-- =====================================================
-- Create Indexes for Performance
-- =====================================================

CREATE INDEX idx_utilisateurs_email ON utilisateurs(email);
CREATE INDEX idx_utilisateurs_role ON utilisateurs(role);
CREATE INDEX idx_parkings_admin ON parkings(admin_parking_id);
CREATE INDEX idx_places_parking ON places(parking_id);
CREATE INDEX idx_places_statut ON places(statut);
CREATE INDEX idx_reservations_conducteur ON reservations(conducteur_id);
CREATE INDEX idx_reservations_place ON reservations(place_id);
CREATE INDEX idx_reservations_dates ON reservations(date_debut, date_fin);
CREATE INDEX idx_vehicules_conducteur ON vehicules(conducteur_id);
CREATE INDEX idx_detection_parking ON detection_ia(parking_id);
CREATE INDEX idx_detection_place ON detection_ia(place_id);
CREATE INDEX idx_detection_date ON detection_ia(date_detection);

-- =====================================================
-- Display Summary
-- =====================================================

SELECT 'Database Setup Complete!' as status;
SELECT COUNT(*) as total_users FROM utilisateurs;
SELECT COUNT(*) as total_parkings FROM parkings;
SELECT COUNT(*) as total_places FROM places;
SELECT COUNT(*) as total_vehicles FROM vehicules;

-- Display created accounts
SELECT 
    u.id,
    u.nom,
    u.prenom,
    u.email,
    u.role,
    CASE 
        WHEN u.role = 'SUPER_ADMIN' THEN 'superadmin@smartparking.com / admin123'
        WHEN u.role = 'ADMIN_PARKING' THEN 'admin@smartparking.com / admin123'
        WHEN u.role = 'CONDUCTEUR' THEN 'jean.dupont@email.com / user123'
    END as credentials
FROM utilisateurs u
ORDER BY u.role;

SELECT 'Setup completed successfully!' as message;
