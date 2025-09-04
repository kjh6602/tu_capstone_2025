# Django 백엔드 Dockerfile
FROM python:3.11-slim

# 작업 디렉토리 설정
WORKDIR /app

# 시스템 패키지 업데이트 및 필요한 패키지 설치 (OpenCV 최소 의존성)
RUN apt-get update && apt-get install -y \
    postgresql-client \
    gcc \
    postgresql-server-dev-all \
    netcat-openbsd \
    libglib2.0-0 \
    libgomp1 \
    && rm -rf /var/lib/apt/lists/*

# Python 의존성 파일 복사 및 설치
COPY Django/requirements-fixed.txt requirements.txt
RUN pip install --upgrade pip
RUN pip install --no-cache-dir -r requirements.txt

# Django 프로젝트 복사
COPY Django/ .

# ClothingGAN 디렉토리 복사 (프로젝트 루트에서)
COPY ClothingGAN/ ./ClothingGAN

# 정적 파일 디렉토리 생성
RUN mkdir -p staticfiles media

# 포트 노출
EXPOSE 8000

# 환경변수 설정
ENV PYTHONUNBUFFERED=1
ENV DJANGO_SETTINGS_MODULE=Capstone_Django.settings.production

# 헬스체크 스크립트 추가
RUN echo '#!/bin/bash\npython manage.py check --deploy' > /app/healthcheck.sh && \
    chmod +x /app/healthcheck.sh

# 시작 스크립트 생성
RUN echo '#!/bin/bash\n\
echo "🚀 Django 서버 시작 중..."\n\
echo "⏳ 데이터베이스 연결 대기..."\n\
while ! nc -z $DATABASE_HOST $DATABASE_PORT; do\n\
  echo "데이터베이스 대기 중... ($DATABASE_HOST:$DATABASE_PORT)"\n\
  sleep 1\n\
done\n\
echo "✅ 데이터베이스 연결됨!"\n\
echo "🔄 마이그레이션 실행 중..."\n\
python manage.py migrate --noinput\n\
echo "📦 정적 파일 수집 중..."\n\
python manage.py collectstatic --noinput\n\
echo "🌟 Gunicorn 서버 시작..."\n\
gunicorn --config gunicorn.conf.py Capstone_Django.wsgi:application' > /app/start.sh && \
    chmod +x /app/start.sh

# Gunicorn 설치
RUN pip install gunicorn

CMD ["/app/start.sh"]
