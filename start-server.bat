@echo off
REM Windows용 서버 시작 배치 파일
REM 사용법: start-server.bat

color 0A
echo.
echo ╔═══════════════════════════════════════════════════╗
echo ║                                                   ║
echo ║   🚀 Capstone 프로젝트 서버 시작                    ║
echo ║                                                   ║
echo ║   Windows용 자동 실행 스크립트                      ║
echo ║                                                   ║
echo ╚═══════════════════════════════════════════════════╝
echo.

REM Docker 설치 확인
docker --version >nul 2>&1
if %errorlevel% neq 0 (
    echo ❌ Docker가 설치되지 않았습니다!
    echo.
    echo Docker Desktop을 설치하세요:
    echo https://www.docker.com/products/docker-desktop
    echo.
    pause
    exit /b 1
)

docker-compose --version >nul 2>&1
if %errorlevel% neq 0 (
    echo ❌ Docker Compose가 설치되지 않았습니다!
    echo.
    echo Docker Desktop과 함께 설치됩니다.
    echo https://www.docker.com/products/docker-desktop
    echo.
    pause
    exit /b 1
)

echo ✅ Docker 설치 확인됨
echo.

REM 환경 선택
echo 🎯 실행 환경을 선택하세요:
echo 1. 🏭 프로덕션 환경 (추천)
echo 2. 🛠️ 개발 환경
echo 3. 🧪 테스트 실행
echo.
set /p choice="선택 (1-3): "

if "%choice%"=="1" goto production
if "%choice%"=="2" goto development  
if "%choice%"=="3" goto test
if "%choice%"=="" goto production
goto production

:production
echo.
echo 🏭 프로덕션 환경으로 실행합니다
set ENVIRONMENT=production
goto setup

:development
echo.
echo 🛠️ 개발 환경으로 실행합니다
set ENVIRONMENT=development
goto setup

:test
echo.
echo 🧪 테스트 실행합니다
docker-compose build django
docker-compose run --rm django python manage.py check
echo.
echo ✅ 테스트 완료!
pause
exit /b 0

:setup
REM .env 파일 확인 및 생성
if not exist ".env" (
    if exist ".env.example" (
        echo 📝 환경변수 파일 생성 중...
        copy ".env.example" ".env" >nul
        echo ✅ .env 파일을 생성했습니다
        echo.
        echo ⚠️ 배포 전에 .env 파일을 확인하고 수정하세요!
        echo 주요 설정 항목:
        echo - SECRET_KEY ^(보안상 중요^)
        echo - DATABASE_PASSWORD ^(데이터베이스 비밀번호^)
        echo - ALLOWED_HOSTS ^(도메인 설정^)
        echo.
        set /p edit_env="'.env' 파일을 지금 편집하시겠습니까? (y/N): "
        if /i "%edit_env%"=="y" notepad .env
    ) else (
        echo ❌ .env.example 파일을 찾을 수 없습니다
        pause
        exit /b 1
    )
)

REM 기존 컨테이너 정리 확인
echo.
set /p clean="🧹 기존 컨테이너를 정리하시겠습니까? (y/N): "
if /i "%clean%"=="y" (
    echo 🧹 기존 컨테이너 정리 중...
    docker-compose down -v >nul 2>&1
    docker system prune -f >nul 2>&1
)

REM 서버 실행
echo.
echo 🚀 서버 실행 중...
echo =================================

if "%ENVIRONMENT%"=="development" (
    echo 🛠️ 개발 환경 빌드 중...
    docker-compose -f docker-compose.dev.yml build
    if %errorlevel% neq 0 (
        echo ❌ 이미지 빌드에 실패했습니다!
        pause
        exit /b 1
    )
    
    echo 🛠️ 개발 서비스 시작 중...
    docker-compose -f docker-compose.dev.yml up -d
    if %errorlevel% neq 0 (
        echo ❌ 서비스 시작에 실패했습니다!
        pause
        exit /b 1
    )
    
    echo.
    echo 🎉 개발 환경이 성공적으로 시작되었습니다!
    echo =================================
    echo 🌐 React 개발 서버: http://localhost:3000
    echo 🔧 Django API 서버: http://localhost:8000  
    echo 📊 Django Admin: http://localhost:8000/admin
    echo 🗄️ PostgreSQL: localhost:5432
) else (
    echo 🏭 프로덕션 환경 빌드 중...
    docker-compose build
    if %errorlevel% neq 0 (
        echo ❌ 이미지 빌드에 실패했습니다!
        pause
        exit /b 1
    )
    
    echo 🏭 프로덕션 서비스 시작 중...
    docker-compose up -d
    if %errorlevel% neq 0 (
        echo ❌ 서비스 시작에 실패했습니다!
        pause
        exit /b 1
    )
    
    echo ⏳ 서비스 시작 대기 중...
    timeout /t 20 /nobreak >nul
    
    echo 🔄 마이그레이션 실행 중...
    docker-compose exec django python manage.py migrate --noinput
    
    echo 📦 정적 파일 수집 중...
    docker-compose exec django python manage.py collectstatic --noinput
    
    echo.
    echo 🎉 프로덕션 환경이 성공적으로 배포되었습니다!
    echo =================================
    echo 🌐 메인 웹사이트: http://localhost
    echo 📊 Django Admin: http://localhost/admin
    echo 🔌 API 엔드포인트: http://localhost/api
)

REM 서비스 상태 확인
echo.
echo 📋 서비스 상태:
if "%ENVIRONMENT%"=="development" (
    docker-compose -f docker-compose.dev.yml ps
) else (
    docker-compose ps
)

REM 슈퍼유저 생성 확인
echo.
set /p superuser="🔑 Django 관리자 계정을 생성하시겠습니까? (y/N): "
if /i "%superuser%"=="y" (
    echo 👤 관리자 계정 생성 중...
    if "%ENVIRONMENT%"=="development" (
        docker-compose -f docker-compose.dev.yml exec django python manage.py createsuperuser
    ) else (
        docker-compose exec django python manage.py createsuperuser
    )
)

REM 웹사이트 테스트
echo.
echo 🔍 웹사이트 연결 테스트 중...
timeout /t 5 /nobreak >nul

if "%ENVIRONMENT%"=="development" (
    set TEST_URL=http://localhost:3000
) else (
    set TEST_URL=http://localhost
)

curl -f -s "%TEST_URL%" >nul 2>&1
if %errorlevel% equ 0 (
    echo ✅ 웹사이트가 정상적으로 실행 중입니다!
) else (
    echo ⚠️ 웹사이트 연결을 확인하세요. 서버가 아직 시작 중일 수 있습니다.
)

REM 유용한 명령어 안내
echo.
echo 💡 유용한 명령어:
echo =================================
echo 📊 서비스 상태 확인: docker-compose ps
echo 📝 로그 확인: docker-compose logs -f
echo 🛑 서비스 중지: docker-compose down
echo 🔄 서비스 재시작: docker-compose restart
echo 🔧 Django 셸: docker-compose exec django python manage.py shell

echo.
echo 🎊 설정 완료! 웹 브라우저에서 확인해보세요! 🎊

REM 자동으로 브라우저 열기
set /p open_browser="🌐 웹 브라우저를 자동으로 열까요? (y/N): "
if /i "%open_browser%"=="y" start "" "%TEST_URL%"

echo.
echo 아무 키나 누르면 종료됩니다...
pause >nul



