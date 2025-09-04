@echo off
REM English version of server startup batch file
REM Usage: start-server-en.bat

echo.
echo ========================================================
echo.
echo   Capstone Project Server Startup
echo.
echo   Windows Automatic Execution Script
echo.
echo ========================================================
echo.

REM Check Docker installation
docker --version >nul 2>&1
if %errorlevel% neq 0 (
    echo ERROR: Docker is not installed!
    echo.
    echo Please install Docker Desktop:
    echo https://www.docker.com/products/docker-desktop
    echo.
    pause
    exit /b 1
)

docker-compose --version >nul 2>&1
if %errorlevel% neq 0 (
    echo ERROR: Docker Compose is not installed!
    echo.
    echo It is installed with Docker Desktop.
    echo https://www.docker.com/products/docker-desktop
    echo.
    pause
    exit /b 1
)

echo OK: Docker installation confirmed
echo.

REM Environment selection
echo Select execution environment:
echo 1. Production Environment (Recommended)
echo 2. Development Environment
echo 3. Test Run
echo.
set /p choice="Choose (1-3): "

if "%choice%"=="1" goto production
if "%choice%"=="2" goto development  
if "%choice%"=="3" goto test
if "%choice%"=="" goto production
goto production

:production
echo.
echo Running in Production Environment
set ENVIRONMENT=production
goto setup

:development
echo.
echo Running in Development Environment
set ENVIRONMENT=development
goto setup

:test
echo.
echo Running Test
docker-compose build django
docker-compose run --rm django python manage.py check
echo.
echo Test completed!
pause
exit /b 0

:setup
REM Check and create .env file
if not exist ".env" (
    if exist ".env.example" (
        echo Creating environment variable file...
        copy ".env.example" ".env" >nul
        echo OK: .env file created
        echo.
        echo WARNING: Please check and modify .env file before deployment!
        echo Important settings:
        echo - SECRET_KEY (important for security)
        echo - DATABASE_PASSWORD (database password)
        echo - ALLOWED_HOSTS (domain settings)
        echo.
        set /p edit_env="Do you want to edit .env file now? (y/N): "
        if /i "%edit_env%"=="y" notepad .env
    ) else (
        echo WARNING: .env.example file not found. Creating default .env file...
        echo # Django Settings > .env
        echo SECRET_KEY=dev-secret-key-change-this-in-production >> .env
        echo DEBUG=False >> .env
        echo DATABASE_NAME=capstone_db >> .env
        echo DATABASE_USER=postgres >> .env
        echo DATABASE_PASSWORD=secure-password-123 >> .env
        echo DATABASE_HOST=db >> .env
        echo DATABASE_PORT=5432 >> .env
        echo ALLOWED_HOSTS=localhost,127.0.0.1 >> .env
        echo CORS_ALLOWED_ORIGINS=http://localhost >> .env
        echo CSRF_TRUSTED_ORIGINS=http://localhost >> .env
        echo USE_HTTPS=False >> .env
        echo REDIS_URL=redis://redis:6379/0 >> .env
        echo OK: Default .env file created
        echo.
        echo WARNING: Please modify the SECRET_KEY and DATABASE_PASSWORD for production!
        echo.
        set /p edit_env="Do you want to edit .env file now? (y/N): "
        if /i "%edit_env%"=="y" notepad .env
    )
)

REM Clean up existing containers
echo.
set /p clean="Do you want to clean up existing containers? (y/N): "
if /i "%clean%"=="y" (
    echo Cleaning up existing containers...
    docker-compose down -v >nul 2>&1
    docker system prune -f >nul 2>&1
)

REM Start server
echo.
echo Starting server...
echo =================================

if "%ENVIRONMENT%"=="development" (
    echo Building development environment...
    docker-compose -f docker-compose.dev.yml build
    if %errorlevel% neq 0 (
        echo ERROR: Image build failed!
        pause
        exit /b 1
    )
    
    echo Starting development services...
    docker-compose -f docker-compose.dev.yml up -d
    if %errorlevel% neq 0 (
        echo ERROR: Service startup failed!
        pause
        exit /b 1
    )
    
    echo.
    echo SUCCESS: Development environment started successfully!
    echo =================================
    echo React Dev Server: http://localhost:3000
    echo Django API Server: http://localhost:8000  
    echo Django Admin: http://localhost:8000/admin
    echo PostgreSQL: localhost:5432
) else (
    echo Building production environment...
    docker-compose build
    if %errorlevel% neq 0 (
        echo ERROR: Image build failed!
        pause
        exit /b 1
    )
    
    echo Starting production services...
    docker-compose up -d
    if %errorlevel% neq 0 (
        echo ERROR: Service startup failed!
        pause
        exit /b 1
    )
    
    echo Waiting for services to start...
    timeout /t 20 /nobreak >nul
    
    echo Running migrations...
    docker-compose exec django python manage.py migrate --noinput
    
    echo Collecting static files...
    docker-compose exec django python manage.py collectstatic --noinput
    
    echo.
    echo SUCCESS: Production environment deployed successfully!
    echo =================================
    echo Main Website: http://localhost
    echo Django Admin: http://localhost/admin
    echo API Endpoints: http://localhost/api
)

REM Check service status
echo.
echo Service Status:
if "%ENVIRONMENT%"=="development" (
    docker-compose -f docker-compose.dev.yml ps
) else (
    docker-compose ps
)

REM Create superuser
echo.
set /p superuser="Do you want to create Django admin account? (y/N): "
if /i "%superuser%"=="y" (
    echo Creating admin account...
    if "%ENVIRONMENT%"=="development" (
        docker-compose -f docker-compose.dev.yml exec django python manage.py createsuperuser
    ) else (
        docker-compose exec django python manage.py createsuperuser
    )
)

REM Test website
echo.
echo Testing website connection...
timeout /t 5 /nobreak >nul

if "%ENVIRONMENT%"=="development" (
    set TEST_URL=http://localhost:3000
) else (
    set TEST_URL=http://localhost
)

curl -f -s "%TEST_URL%" >nul 2>&1
if %errorlevel% equ 0 (
    echo OK: Website is running successfully!
) else (
    echo WARNING: Please check website connection. Server might still be starting.
)

REM Useful commands
echo.
echo Useful Commands:
echo =================================
echo Check service status: docker-compose ps
echo View logs: docker-compose logs -f
echo Stop services: docker-compose down
echo Restart services: docker-compose restart
echo Django shell: docker-compose exec django python manage.py shell

echo.
echo Setup complete! Check it in your web browser!

REM Auto open browser
set /p open_browser="Do you want to open web browser automatically? (y/N): "
if /i "%open_browser%"=="y" start "" "%TEST_URL%"

echo.
echo Press any key to exit...
pause >nul
