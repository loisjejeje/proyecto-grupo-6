#!/bin/sh
cd "$(dirname "$0")/.." || exit 1
sh scripts/compilar.sh && java -Dfile.encoding=UTF-8 -cp out PruebasModulos
