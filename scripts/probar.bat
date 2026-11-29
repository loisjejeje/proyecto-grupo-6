@echo off
call "%~dp0compilar.bat" && java -Dfile.encoding=UTF-8 -cp out PruebasModulos
