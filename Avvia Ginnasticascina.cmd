@echo off
title Ginnasticascina - sito in locale
cd /d "%~dp0"
if not exist node_modules (
  echo Installo le dipendenze, solo la prima volta...
  call npm install
)
start "" http://localhost:4321/
call npm run dev
