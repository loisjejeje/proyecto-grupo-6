#!/bin/sh
cd "$(dirname "$0")/.." || exit 1
sh scripts/compilar.sh && java -cp out MenuPrincipal
