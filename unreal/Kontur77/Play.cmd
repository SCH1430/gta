@echo off
setlocal
set "Editor=%USERPROFILE%\Epic Games\UE_5.9\Engine\Binaries\Win64\UnrealEditor.exe"
if not exist "%Editor%" set "Editor=%ProgramFiles%\Epic Games\UE_5.9\Engine\Binaries\Win64\UnrealEditor.exe"
if not exist "%Editor%" (
    echo Unreal Engine 5.9 not found. Open Kontur77.uproject with UE 5.9.
    pause
    exit /b 1
)
if not exist "%~dp0Binaries\Win64\UnrealEditor-Kontur77.dll" (
    echo Build the editor module with BuildEditor.ps1 first.
    pause
    exit /b 1
)
start "" "%Editor%" "%~dp0Kontur77.uproject" -game -windowed -ResX=1152 -ResY=648 -NoSplash -NoLiveCoding
