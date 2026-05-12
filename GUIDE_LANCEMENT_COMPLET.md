# 🚗 Smart Parking System - Guide de Lancement Complet

## 📋 Étapes Préparatoires

### ÉTAPE 1: Fermer tous les processus existants

```powershell
# Fermer tous les processus Java (Spring Boot)
taskkill /F /IM java.exe

# Fermer les processus Node.js (Next.js)
taskkill /F /IM node.exe

# Fermer les processus Python (IoT)
taskkill /F /IM python.exe
```

### ÉTAPE 2: Vérifier et fermer les ports utilisés

```powershell
# Vérifier les ports utilisés
netstat -ano | findstr :8080
netstat -ano | findstr :8081
netstat -ano | findstr :3000

# Si des ports sont occupés, fermer les processus correspondants
# Exemple: taskkill /F /PID [PID_DU_PROCESSUS]
```

## 🚀 Lancement du Système Complet

### ÉTAPE 3: Lancer le Backend Spring Boot

```powershell
# Naviguer vers le dossier backend
cd C:\Users\abodb\Desktop\projet_Pfa\Smart-Parking-System\backend

# Lancer Spring Boot en arrière-plan
start "Backend Spring Boot" cmd /k "mvn spring-boot:run"

# OU lancer directement (occupe le terminal)
mvn spring-boot:run
```

**Attendre que le backend soit complètement démarré** (vous devriez voir):
```
Started BackendApplication in X.XXX seconds
Tomcat started on port 8081
```

### ÉTAPE 4: Lancer le Frontend Next.js

```powershell
# Ouvrir un nouveau terminal
# Naviguer vers le dossier frontend
cd C:\Users\abodb\Desktop\projet_Pfa\Smart-Parking-System\JADID

# Lancer Next.js en arrière-plan
start "Frontend Next.js" cmd /k "npm run dev"

# OU lancer directement (occupe le terminal)
npm run dev
```

**Le frontend sera disponible sur**: http://localhost:3000

### ÉTAPE 5: Lancer le Système IoT de Détection

```powershell
# Ouvrir un nouveau terminal
# Naviguer vers le dossier electronique
cd C:\Users\abodb\Desktop\projet_Pfa\Smart-Parking-System\electronique

# Lancer la détection IoT en arrière-plan
start "IoT Detection" cmd /k "python detection_synchronisee.py"

# OU lancer directement (occupe le terminal)
python detection_synchronisee.py
```

## ✅ Vérification du Système

### ÉTAPE 6: Vérifier la synchronisation complète

1. **Backend**: http://localhost:8081/api
   - Vérifier Swagger UI: http://localhost:8081/swagger-ui.html
   - Tester API: http://localhost:8081/api/parkings/disponibles

2. **Frontend**: http://localhost:3000
   - Accéder à l'interface de réservation
   - Tester la création de réservation

3. **IoT**: Vérifier les logs dans le terminal IoT
   - Devrait afficher: "✓ 69 places chargées"
   - Détections toutes les 3 secondes

## 🔧 Scripts de Lancement Automatique

### Script PowerShell Complet

Créer un fichier `lancer_systeme.ps1`:

```powershell
# Script de lancement complet du Smart Parking System

Write-Host "🚗 Lancement du Smart Parking System..." -ForegroundColor Green

# ÉTAPE 1: Fermer les processus existants
Write-Host "📋 ÉTAPE 1: Fermeture des processus existants..." -ForegroundColor Yellow
taskkill /F /IM java.exe -ErrorAction SilentlyContinue
taskkill /F /IM node.exe -ErrorAction SilentlyContinue
taskkill /F /IM python.exe -ErrorAction SilentlyContinue
Start-Sleep 2

# ÉTAPE 2: Lancer le Backend
Write-Host "🚀 ÉTAPE 2: Lancement du Backend Spring Boot..." -ForegroundColor Yellow
start "Backend" powershell -Command "cd 'C:\Users\abodb\Desktop\projet_Pfa\Smart-Parking-System\backend'; mvn spring-boot:run"
Start-Sleep 10

# ÉTAPE 3: Lancer le Frontend
Write-Host "🌐 ÉTAPE 3: Lancement du Frontend Next.js..." -ForegroundColor Yellow
start "Frontend" powershell -Command "cd 'C:\Users\abodb\Desktop\projet_Pfa\Smart-Parking-System\JADID'; npm run dev"
Start-Sleep 5

# ÉTAPE 4: Lancer l'IoT
Write-Host "📡 ÉTAPE 4: Lancement du système IoT..." -ForegroundColor Yellow
start "IoT" powershell -Command "cd 'C:\Users\abodb\Desktop\projet_Pfa\Smart-Parking-System\electronique'; python detection_synchronisee.py"

Write-Host "✅ Système Smart Parking lancé avec succès!" -ForegroundColor Green
Write-Host "📱 Frontend: http://localhost:3000" -ForegroundColor Cyan
Write-Host "🔧 Backend API: http://localhost:8081/api" -ForegroundColor Cyan
Write-Host "📚 Swagger UI: http://localhost:8081/swagger-ui.html" -ForegroundColor Cyan
```

### Script Batch (.bat) pour Windows

Créer un fichier `lancer_systeme.bat`:

```batch
@echo off
title Smart Parking System Launcher

echo 🚗 Lancement du Smart Parking System...

echo 📋 ÉTAPE 1: Fermeture des processus existants...
taskkill /F /IM java.exe >nul 2>&1
taskkill /F /IM node.exe >nul 2>&1
taskkill /F /IM python.exe >nul 2>&1
timeout /t 2 /nobreak >nul

echo 🚀 ÉTAPE 2: Lancement du Backend Spring Boot...
start "Backend" cmd /k "cd /d C:\Users\abodb\Desktop\projet_Pfa\Smart-Parking-System\backend && mvn spring-boot:run"
timeout /t 10 /nobreak >nul

echo 🌐 ÉTAPE 3: Lancement du Frontend Next.js...
start "Frontend" cmd /k "cd /d C:\Users\abodb\Desktop\projet_Pfa\Smart-Parking-System\JADID && npm run dev"
timeout /t 5 /nobreak >nul

echo 📡 ÉTAPE 4: Lancement du système IoT...
start "IoT" cmd /k "cd /d C:\Users\abodb\Desktop\projet_Pfa\Smart-Parking-System\electronique && python detection_synchronisee.py"

echo.
echo ✅ Système Smart Parking lancé avec succès!
echo 📱 Frontend: http://localhost:3000
echo 🔧 Backend API: http://localhost:8081/api
echo 📚 Swagger UI: http://localhost:8081/swagger-ui.html
echo.
pause
```

## 🛠️ Dépannage

### Problèmes Communs

1. **Port 8081 déjà utilisé**:
   ```powershell
   netstat -ano | findstr :8081
   taskkill /F /PID [PID]
   ```

2. **Backend ne démarre pas**:
   - Vérifier la configuration MySQL dans `application.properties`
   - S'assurer que MySQL est en cours d'exécution

3. **Frontend ne se connecte pas**:
   - Vérifier que le backend est bien démarré
   - Confirmer l'URL dans `src/services/api.js`

4. **IoT ne communique pas**:
   - Vérifier les URLs dans `detection_synchronisee.py`
   - Confirmer que l'API backend est accessible

### Logs Utiles

- **Backend Logs**: Console Spring Boot
- **Frontend Logs**: Navigateur (F12) + console Next.js
- **IoT Logs**: Terminal de détection

## 📊 Architecture du Système

```
┌─────────────────┐    ┌─────────────────┐    ┌─────────────────┐
│   Frontend      │    │    Backend      │    │   IoT System    │
│   (Next.js)     │◄──►│  (Spring Boot)  │◄──►│   (Python)      │
│   Port: 3000    │    │   Port: 8081    │    │   Detection     │
└─────────────────┘    └─────────────────┘    └─────────────────┘
         │                       │                       │
         └───────────────────────┼───────────────────────┘
                                 │
                    ┌─────────────────┐
                    │  Synchronisation│
                    │   Temps Réel    │
                    └─────────────────┘
```

## 🎯 Résultat Attendu

Une fois le système complètement lancé:

1. **Frontend**: Interface utilisateur accessible sur http://localhost:3000
2. **Backend**: API REST fonctionnelle sur http://localhost:8081/api
3. **IoT**: Détection automatique des places de parking
4. **Synchronisation**: Mise à jour temps réel entre les trois composants

Le système est prêt pour les réservations et la surveillance du parking! 🎉
