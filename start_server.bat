@echo off
echo Starting Local Server for AlgoVis...
echo Access the site at http://localhost:8000
start http://localhost:8000
python -m http.server 8000
