@echo off
echo 🚀 Instalando OCR PRISMA...
echo.

echo 📦 Instalando dependencias principales...
call npm install
if errorlevel 1 goto error

echo.
echo 🖥️ Instalando dependencias del servidor...
cd server
call npm install
if errorlevel 1 goto error

echo.
echo 🌐 Instalando dependencias del cliente...
cd ..\client
call npm install
if errorlevel 1 goto error

echo.
echo ✅ Instalación completada exitosamente!
echo.
echo 🎯 Para ejecutar el proyecto:
echo    npm run dev
echo.
echo 📚 Documentación disponible en README.md
echo.
pause
goto end

:error
echo.
echo ❌ Error durante la instalación.
echo Verifica tu conexión a internet y que tengas Node.js instalado.
echo.
pause

:end
