@echo off
title Smart Parking System - Lancement Complet
color 0A

echo.
echo ===============================================
echo    🚗 Smart Parking System - Lancement Complet
echo ===============================================
echo.

echo 📋 ÉTAPE 1: Vérification des prérequis...
echo.

:: Vérifier Java
java -version >nul 2>&1
if %errorlevel% neq 0 (
    echo ❌ Java n'est pas installé ou pas dans le PATH
    echo Veuillez installer Java 21 et l'ajouter au PATH
    pause
    exit /b 1
)
echo ✅ Java détecté

:: Vérifier Node.js
node --version >nul 2>&1
if %errorlevel% neq 0 (
    echo ❌ Node.js n'est pas installé ou pas dans le PATH
    echo Veuillez installer Node.js 18+ et l'ajouter au PATH
    pause
    exit /b 1
)
echo ✅ Node.js détecté

:: Vérifier Python
python --version >nul 2>&1
if %errorlevel% neq 0 (
    echo ❌ Python n'est pas installé ou pas dans le PATH
    echo Veuillez installer Python 3 et l'ajouter au PATH
    pause
    exit /b 1
)
echo ✅ Python détecté

echo.
echo 📋 ÉTAPE 2: Vérification XAMPP...
echo.

:: Vérifier si MySQL XAMPP est en cours d'exécution
netstat -ano | findstr :3306 >nul 2>&1
if %errorlevel% neq 0 (
    echo ❌ MySQL XAMPP n'est pas démarré
    echo Veuillez démarrer XAMPP et lancer le service MySQL
    pause
    exit /b 1
)
echo ✅ MySQL XAMPP détecté

echo.
echo 📋 ÉTAPE 3: Configuration de la base de données...
echo.

:: Copier la configuration XAMPP
copy "backend\src\main\resources\application.properties" "backend\src\main\resources\application.properties.backup" >nul 2>&1
copy "application-xampp.properties" "backend\src\main\resources\application.properties" >nul 2>&1
echo ✅ Configuration XAMPP appliquée

echo.
echo 📋 ÉTAPE 4: Démarrage des services...
echo.

:: Démarrer le Backend
echo 🚀 Démarrage du Backend Spring Boot...
start "Smart Parking Backend" cmd /k "cd /d %~dp0backend && echo Backend Smart Parking en cours de démarrage... && mvn spring-boot:run"
timeout /t 15 /nobreak >nul

:: Démarrer le Frontend
echo 🌐 Démarrage du Frontend Next.js...
start "Smart Parking Frontend" cmd /k "cd /d %~dp0JADID && echo Frontend Smart Parking en cours de démarrage... && npm run dev"
timeout /t 10 /nobreak >nul

:: Démarrer l'IoT (optionnel)
echo 📡 Voulez-vous démarrer le système IoT de détection? (O/N)
set /p choix=
if /i "%choix%"=="O" (
    echo 🤖 Démarrage du système IoT...
    start "Smart Parking IoT" cmd /k "cd /d %~dp0electronique && echo Système IoT en cours de démarrage... && python detection_synchronisee.py"
)

echo.
echo ===============================================
echo    ✅ Smart Parking System lancé avec succès!
echo ===============================================
echo.
echo 📱 Frontend:     http://localhost:3000
echo 🔧 Backend:      http://localhost:8081/api
echo 📚 Swagger UI:  http://localhost:8081/swagger-ui.html
echo 📊 Monitoring:  http://localhost:8081/actuator/health
echo 🗄️ phpMyAdmin:   http://localhost/phpmyadmin
echo.
echo 👤 Comptes disponibles:
echo    Super Admin: superadmin@smartparking.com / admin123
echo    Admin:       admin@smartparking.com / admin123
echo    Conducteur:  jean.dupont@email.com / user123
echo.
echo Pour arrêter tous les services, fermez les fenêtres correspondantes.
echo.
pause
