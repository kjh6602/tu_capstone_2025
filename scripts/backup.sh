#!/bin/bash

# 데이터베이스 백업 스크립트
# 사용법: ./backup.sh

# 색상 설정
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
RED='\033[0;31m'
NC='\033[0m'

# 설정
BACKUP_DIR="./backups"
DATE=$(date +%Y%m%d_%H%M%S)
DB_CONTAINER="capstone_db"
DB_NAME="capstone_db"
DB_USER="postgres"

echo -e "${GREEN}📦 데이터베이스 백업 시작${NC}"

# 백업 디렉토리 생성
mkdir -p $BACKUP_DIR

# Docker 컨테이너 실행 확인
if ! docker ps | grep -q $DB_CONTAINER; then
    echo -e "${RED}❌ 데이터베이스 컨테이너가 실행 중이지 않습니다!${NC}"
    exit 1
fi

# 데이터베이스 백업
echo -e "${YELLOW}💾 데이터베이스 덤프 생성 중...${NC}"
docker-compose exec -T db pg_dump -U $DB_USER $DB_NAME > "$BACKUP_DIR/backup_${DATE}.sql"

if [ $? -eq 0 ]; then
    # 백업 파일 압축
    echo -e "${YELLOW}🗜️ 백업 파일 압축 중...${NC}"
    gzip "$BACKUP_DIR/backup_${DATE}.sql"
    
    # 미디어 파일 백업 (선택사항)
    echo -e "${YELLOW}📸 미디어 파일 백업 중...${NC}"
    docker run --rm -v "$(pwd)":/backup -v capstone_media_volume:/media alpine tar czf "/backup/$BACKUP_DIR/media_${DATE}.tar.gz" -C /media .
    
    echo -e "${GREEN}✅ 백업 완료: backup_${DATE}.sql.gz${NC}"
    echo -e "${GREEN}✅ 미디어 백업 완료: media_${DATE}.tar.gz${NC}"
    
    # 파일 크기 출력
    ls -lh "$BACKUP_DIR/backup_${DATE}.sql.gz"
    ls -lh "$BACKUP_DIR/media_${DATE}.tar.gz"
    
else
    echo -e "${RED}❌ 백업 실패!${NC}"
    exit 1
fi

# 오래된 백업 파일 정리 (30일 이상)
echo -e "${YELLOW}🧹 오래된 백업 파일 정리 중...${NC}"
find $BACKUP_DIR -name "backup_*.sql.gz" -mtime +30 -delete
find $BACKUP_DIR -name "media_*.tar.gz" -mtime +30 -delete

echo -e "${GREEN}🎉 백업 작업 완료!${NC}"



