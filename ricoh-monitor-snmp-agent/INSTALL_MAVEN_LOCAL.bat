@echo off
echo ==========================================
echo Installation Maven locale (sans admin)
echo ==========================================
echo.

echo 1. Création du répertoire local...
if not exist "%USERPROFILE%\maven-local" mkdir "%USERPROFILE%\maven-local"

echo.
echo 2. Téléchargement de Maven...
powershell -Command "Invoke-WebRequest -Uri 'https://archive.apache.org/dist/maven/maven-3/3.9.6/binaries/apache-maven-3.9.6-bin.zip' -OutFile '%USERPROFILE%\maven-local\maven.zip'"

echo.
echo 3. Extraction de Maven...
powershell -Command "Expand-Archive -Path '%USERPROFILE%\maven-local\maven.zip' -DestinationPath '%USERPROFILE%\maven-local' -Force"

echo.
echo 4. Création d'un script de démarrage...
echo @echo off > "%USERPROFILE%\maven-local\maven.bat"
echo set MAVEN_HOME=%USERPROFILE%\maven-local\apache-maven-3.9.6 >> "%USERPROFILE%\maven-local\maven.bat"
echo set PATH=%%MAVEN_HOME%%\bin;%%PATH%% >> "%USERPROFILE%\maven-local\maven.bat"
echo %%MAVEN_HOME%%\bin\mvn %%* >> "%USERPROFILE%\maven-local\maven.bat"

echo.
echo 5. Nettoyage...
del "%USERPROFILE%\maven-local\maven.zip"

echo.
echo ==========================================
echo Installation locale terminée !
echo ==========================================
echo.
echo Maven installé dans: %USERPROFILE%\maven-local
echo.
echo Pour utiliser Maven, lancez: %USERPROFILE%\maven-local\maven.bat
echo.
pause
