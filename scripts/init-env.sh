#!/bin/bash

# 환경 설정 초기화 스크립트
# 첫 배포 시 필요한 환경변수 파일들을 생성합니다.

# 색상 설정
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
RED='\033[0;31m'
NC='\033[0m'

echo -e "${GREEN}🔧 환경 설정 초기화${NC}"
echo "================================="

# .env 파일 생성
if [ ! -f ".env" ]; then
    echo -e "${YELLOW}📝 .env 파일 생성 중...${NC}"
    
    # 랜덤 시크릿 키 생성
    SECRET_KEY=$(python3 -c "import secrets; print(secrets.token_urlsafe(50))")
    DB_PASSWORD=$(python3 -c "import secrets; print(secrets.token_urlsafe(16))")
    
    cat > .env << EOF
# Django 설정
SECRET_KEY=${SECRET_KEY}
DEBUG=False

# 데이터베이스 설정
DATABASE_NAME=capstone_db
DATABASE_USER=postgres
DATABASE_PASSWORD=${DB_PASSWORD}
DATABASE_HOST=db
DATABASE_PORT=5432

# 도메인 설정 (배포시 실제 도메인으로 변경하세요)
ALLOWED_HOSTS=localhost,127.0.0.1
CORS_ALLOWED_ORIGINS=http://localhost
CSRF_TRUSTED_ORIGINS=http://localhost

# HTTPS 설정 (SSL 인증서 사용시 True로 변경)
USE_HTTPS=False

# Redis 설정
REDIS_URL=redis://redis:6379/0

# 이메일 설정 (필요시 주석 해제하고 설정)
# EMAIL_HOST=smtp.gmail.com
# EMAIL_PORT=587
# EMAIL_USE_TLS=True
# EMAIL_HOST_USER=your-email@gmail.com
# EMAIL_HOST_PASSWORD=your-app-password
# DEFAULT_FROM_EMAIL=your-email@gmail.com
EOF

    echo -e "${GREEN}✅ .env 파일이 생성되었습니다!${NC}"
    echo -e "${YELLOW}⚠️  프로덕션 배포 전에 도메인 설정을 변경해주세요!${NC}"
else
    echo -e "${YELLOW}ℹ️  .env 파일이 이미 존재합니다.${NC}"
fi

# 개발용 .env 파일 생성
if [ ! -f ".env.dev" ]; then
    echo -e "${YELLOW}📝 .env.dev 파일 생성 중...${NC}"
    
    cat > .env.dev << EOF
# 개발 환경 설정
SECRET_KEY=dev-secret-key-not-for-production
DEBUG=True

# 개발용 데이터베이스
DATABASE_NAME=capstone_dev
DATABASE_USER=postgres
DATABASE_PASSWORD=devpassword
DATABASE_HOST=localhost
DATABASE_PORT=5432

# 개발용 도메인 설정
ALLOWED_HOSTS=localhost,127.0.0.1
CORS_ALLOWED_ORIGINS=http://localhost:3000,http://localhost:5173,http://127.0.0.1:3000
CSRF_TRUSTED_ORIGINS=http://localhost:3000,http://localhost:5173,http://127.0.0.1:3000

# HTTPS 비활성화
USE_HTTPS=False
EOF

    echo -e "${GREEN}✅ .env.dev 파일이 생성되었습니다!${NC}"
else
    echo -e "${YELLOW}ℹ️  .env.dev 파일이 이미 존재합니다.${NC}"
fi

# 백업 디렉토리 생성
mkdir -p backups
mkdir -p nginx/ssl
mkdir -p scripts

echo ""
echo -e "${GREEN}🎉 환경 설정 초기화 완료!${NC}"
echo "================================="
echo "다음 단계:"
echo "1. .env 파일에서 도메인 설정 확인/수정"
echo "2. SSL 사용시 인증서를 nginx/ssl 디렉토리에 배치"
echo "3. ./deploy.sh production 명령어로 배포 시작"
echo ""
echo -e "${YELLOW}📁 생성된 파일들:${NC}"
ls -la .env* 2>/dev/null
echo ""
echo -e "${YELLOW}📁 생성된 디렉토리들:${NC}"
ls -la backups/ nginx/ssl/ scripts/ 2>/dev/null



