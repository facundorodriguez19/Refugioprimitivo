@echo off
title Oraculo Next localhost 3000
cd /d "%~dp0"
"C:\Program Files\nodejs\npm.cmd" run dev -- -H 127.0.0.1 -p 3000
