@echo off
cls
echo.
echo  ███████╗ ██████╗██████╗     ██████╗ ██████╗ ██╗███████╗███╗   ███╗ █████╗ 
echo  ██╔══██║██╔════╝██╔══██╗    ██╔══██╗██╔══██╗██║██╔════╝████╗ ████║██╔══██╗
echo  ██║  ██║██║     ██████╔╝    ██████╔╝██████╔╝██║███████╗██╔████╔██║███████║
echo  ██║  ██║██║     ██╔══██╗    ██╔═══╝ ██╔══██╗██║╚════██║██║╚██╔╝██║██╔══██║
echo  ███████╔╝╚██████╗██║  ██║    ██║     ██║  ██║██║███████║██║ ╚═╝ ██║██║  ██║
echo  ╚══════╝  ╚═════╝╚═╝  ╚═╝    ╚═╝     ╚═╝  ╚═╝╚═╝╚══════╝╚═╝     ╚═╝╚═╝  ╚═╝
echo.
echo                     🔍 Sistema de Procesamiento OCR para Facturas
echo                              Desarrollado por Miguel Maidana - TSOFT
echo.
echo ================================================================================
echo.

:menu
echo  Selecciona una opción:
echo.
echo  [1] 🚀 Iniciar aplicación completa (Frontend + Backend)
echo  [2] 🖥️  Iniciar solo Backend (Puerto 5001)
echo  [3] 🌐 Iniciar solo Frontend (Puerto 3000)
echo  [4] 🧪 Ejecutar pruebas del sistema OCR
echo  [5] 📊 Verificar estado del servidor
echo  [6] 📚 Ver documentación
echo  [7] 🔧 Instalar dependencias
echo  [8] ❌ Salir
echo.
set /p choice="👉 Ingresa tu opción (1-8): "

if "%choice%"=="1" goto start_full
if "%choice%"=="2" goto start_backend
if "%choice%"=="3" goto start_frontend
if "%choice%"=="4" goto run_tests
if "%choice%"=="5" goto check_health
if "%choice%"=="6" goto show_docs
if "%choice%"=="7" goto install_deps
if "%choice%"=="8" goto exit
echo.
echo ❌ Opción inválida. Intenta nuevamente.
echo.
goto menu

:start_full
echo.
echo 🚀 Iniciando aplicación completa...
echo.
echo ⚠️  IMPORTANTE: Esto abrirá dos ventanas de terminal
echo    - Backend en puerto 5001
echo    - Frontend en puerto 3000
echo.
echo 📱 La aplicación se abrirá automáticamente en tu navegador
echo 🔗 URL: http://localhost:3000
echo.
pause
start "OCR PRISMA - Backend" cmd /k "cd server && node index.js"
timeout /t 3 /nobreak > nul
start "OCR PRISMA - Frontend" cmd /k "cd client && npm start"
echo.
echo ✅ Aplicación iniciada!
echo 📝 Revisa las ventanas de terminal para ver el estado
goto end

:start_backend
echo.
echo 🖥️ Iniciando Backend...
echo 🔗 URL: http://localhost:5001
echo.
cd server
node index.js
goto end

:start_frontend
echo.
echo 🌐 Iniciando Frontend...
echo 🔗 URL: http://localhost:3000
echo.
cd client
npm start
goto end

:run_tests
echo.
echo 🧪 Ejecutando pruebas del sistema OCR...
echo.
cd server
node test/ocrService.test.js
echo.
echo ✅ Pruebas completadas!
pause
goto menu

:check_health
echo.
echo 📊 Verificando estado del servidor...
echo.
cd server
node test-health.js
echo.
pause
goto menu

:show_docs
echo.
echo 📚 Abriendo documentación...
echo.
if exist "DOCS.md" (
    start notepad "DOCS.md"
) else (
    echo ❌ Archivo de documentación no encontrado
)
if exist "README.md" (
    start notepad "README.md"
) else (
    echo ❌ Archivo README no encontrado
)
pause
goto menu

:install_deps
echo.
echo 🔧 Instalando dependencias...
echo.
echo 📦 Instalando dependencias principales...
call npm install
echo.
echo 🖥️ Instalando dependencias del servidor...
cd server
call npm install
cd ..
echo.
echo 🌐 Instalando dependencias del cliente...
cd client
call npm install
cd ..
echo.
echo ✅ Todas las dependencias instaladas!
pause
goto menu

:exit
echo.
echo 👋 ¡Gracias por usar OCR PRISMA!
echo 📧 Contacto: miguel.maidana@tsoft.com
echo.
exit

:end
echo.
pause
