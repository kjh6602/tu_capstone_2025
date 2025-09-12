@echo off
echo 환경변수를 설정합니다...

set DATABASE_NAME=capstone_db
set DATABASE_USER=postgres
set DATABASE_PASSWORD=password
set DATABASE_HOST=db
set DATABASE_PORT=5432

set SECRET_KEY=your-secret-key-here-change-in-production
set DEBUG=True
set ALLOWED_HOSTS=localhost,127.0.0.1

set CORS_ALLOWED_ORIGINS=http://localhost:3000,http://127.0.0.1:3000,http://localhost:5173
set CSRF_TRUSTED_ORIGINS=http://localhost:3000,http://127.0.0.1:3000,http://localhost:5173

set REDIS_URL=redis://redis:6379/0

echo 환경변수 설정 완료!
echo Docker Compose를 실행하세요: docker-compose up --build
pause
