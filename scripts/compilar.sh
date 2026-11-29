#!/bin/sh
# Compila todo el proyecto en la carpeta out/ (ejecutar desde cualquier lugar)
cd "$(dirname "$0")/.." || exit 1
mkdir -p out
javac -encoding UTF-8 -d out clases/*.java vistas/*.java pruebas/*.java && echo "Compilacion correcta"
