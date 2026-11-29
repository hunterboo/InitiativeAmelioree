@echo off
chcp 65001 >nul
cd /d "%~dp0"
echo === Initiative Amelioree : installation / mise a jour ===
echo.
where node >nul 2>nul
if errorlevel 1 (
  echo Node.js est introuvable. Installez-le depuis https://nodejs.org ^(version LTS^), puis relancez ce fichier.
  pause
  exit /b 1
)
for /f "delims=" %%v in ('node -v') do echo Node.js %%v detecte.
echo.
echo 1/3 Installation des dependances (quelques minutes, connexion internet necessaire)...
call npm install
if errorlevel 1 goto erreur
echo.
echo 2/3 Construction de l'application...
call npm run build
if errorlevel 1 goto erreur
echo.
echo 3/3 Compilation du lanceur...
call lanceur\Compiler.bat
if errorlevel 1 goto erreur
echo.
echo Termine. Lancez "Serveur InitiativeAmelioree.exe".
pause
exit /b 0

:erreur
echo.
echo *** Une etape a echoue : copiez les messages ci-dessus et envoyez-les a Claude. ***
pause
exit /b 1
