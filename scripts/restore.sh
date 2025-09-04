#!/bin/bash

# 데이터베이스 복원 스크립트
# 사용법: ./restore.sh backup_file.sql.gz

# 색상 설정
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
RED='\033[0;31m'
NC='\033[0m'

# 인자 확인
if [ $# -eq 0 ]; then
    echo -e "${RED}❌ 백업 파일을 지정해주세요!${NC}"
    echo "사용법: $0 backup_file.sql.gz"
    echo ""
    echo "사용 가능한 백업 파일:"
    ls -la backups/backup_*.sql.gz 2>/dev/null || echo "백업 파일이 없습니다."
    exit 1
fi

BACKUP_FILE=$1
DB_CONTAINER="capstone_db"
DB_NAME="capstone_db"
DB_USER="postgres"

echo -e "${GREEN}🔄 데이터베이스 복원 시작${NC}"

# 백업 파일 존재 확인
if [ ! -f "$BACKUP_FILE" ]; then
    echo -e "${RED}❌ 백업 파일을 찾을 수 없습니다: $BACKUP_FILE${NC}"
    exit 1
fi

# Docker 컨테이너 실행 확인
if ! docker ps | grep -q $DB_CONTAINER; then
    echo -e "${RED}❌ 데이터베이스 컨테이너가 실행 중이지 않습니다!${NC}"
    echo "다음 명령어로 서비스를 시작하세요: docker-compose up -d"
    exit 1
fi

# 확인 메시지
echo -e "${YELLOW}⚠️  경고: 현재 데이터베이스의 모든 데이터가 삭제됩니다!${NC}"
read -p "계속하시겠습니까? (y/N): " confirm

if [[ ! $confirm =~ ^[Yy]$ ]]; then
    echo "복원이 취소되었습니다."
    exit 0
fi

# 현재 데이터베이스 백업 (안전을 위해)
echo -e "${YELLOW}💾 현재 데이터베이스 자동 백업 중...${NC}"
DATE=$(date +%Y%m%d_%H%M%S)
docker-compose exec -T db pg_dump -U $DB_USER $DB_NAME > "backups/auto_backup_before_restore_${DATE}.sql"

# 백업 파일 압축 해제 (필요시)
TEMP_SQL_FILE=""
if [[ $BACKUP_FILE == *.gz ]]; then
    echo -e "${YELLOW}🗜️ 압축 파일 해제 중...${NC}"
    TEMP_SQL_FILE="/tmp/restore_temp_${DATE}.sql"
    gunzip -c "$BACKUP_FILE" > "$TEMP_SQL_FILE"
    SQL_FILE="$TEMP_SQL_FILE"
else
    SQL_FILE="$BACKUP_FILE"
fi

# 데이터베이스 재생성
echo -e "${YELLOW}🗃️ 데이터베이스 재생성 중...${NC}"
docker-compose exec db dropdb -U $DB_USER $DB_NAME
docker-compose exec db createdb -U $DB_USER $DB_NAME

# 데이터베이스 복원
echo -e "${YELLOW}📥 데이터베이스 복원 중...${NC}"
docker-compose exec -T db psql -U $DB_USER $DB_NAME < "$SQL_FILE"

if [ $? -eq 0 ]; then
    echo -e "${GREEN}✅ 데이터베이스 복원 완료!${NC}"
    
    # Django 마이그레이션 실행
    echo -e "${YELLOW}🔄 Django 마이그레이션 실행 중...${NC}"
    docker-compose exec django python manage.py migrate
    
    echo -e "${GREEN}🎉 복원 작업 완료!${NC}"
else
    echo -e "${RED}❌ 복원 실패!${NC}"
    
    # 자동 백업으로 롤백
    echo -e "${YELLOW}🔄 자동 백업으로 롤백 중...${NC}"
    docker-compose exec db dropdb -U $DB_USER $DB_NAME
    docker-compose exec db createdb -U $DB_USER $DB_NAME
    docker-compose exec -T db psql -U $DB_USER $DB_NAME < "backups/auto_backup_before_restore_${DATE}.sql"
    
    exit 1
fi

# 임시 파일 정리
if [ -n "$TEMP_SQL_FILE" ]; then
    rm -f "$TEMP_SQL_FILE"
fi

echo ""
echo "복원된 데이터베이스 정보:"
docker-compose exec db psql -U $DB_USER $DB_NAME -c "\dt"



