@echo off
cd /d "%~dp0.."
if not exist out mkdir out
javac -encoding UTF-8 -d out clases\*.java vistas\*.java pruebas\*.java && echo Compilacion correcta
