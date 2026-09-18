@echo off
start "" "C:\xampp\apache\bin\httpd.exe"
start "" "C:\xampp\mysql\bin\mysqld.exe"
timeout /t 5 /nobreak
cd /d "C:\Users\Alan_\Documents\Proyectos\picosos-pos/picosos-pos"
start npm run dev
timeout /t 3 /nobreak
start http://localhost:5173