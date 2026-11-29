@echo off
chcp 65001 >nul
rem Compile le lanceur avec le compilateur C# fourni avec Windows (.NET Framework 4)
set CSC=%WINDIR%\Microsoft.NET\Framework64\v4.0.30319\csc.exe
if not exist "%CSC%" set CSC=%WINDIR%\Microsoft.NET\Framework\v4.0.30319\csc.exe
if not exist "%CSC%" (
  echo Compilateur C# introuvable.
  pause
  exit /b 1
)
cd /d "%~dp0"
"%CSC%" /nologo /codepage:65001 /target:winexe /optimize+ /out:"..\Serveur InitiativeAmelioree.exe" /reference:System.Windows.Forms.dll /reference:System.Drawing.dll Lanceur.cs
if errorlevel 1 (
  echo.
  echo La compilation du lanceur a echoue.
  pause
  exit /b 1
)
echo Lanceur compile : "Serveur InitiativeAmelioree.exe"
