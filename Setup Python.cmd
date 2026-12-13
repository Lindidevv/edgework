@echo off
cd /d "%~dp0"
python -m venv .venv || exit /b 1
.venv\Scripts\python.exe -m pip install -r vendor\awesome-claude-trading\code\requirements.txt
pause
