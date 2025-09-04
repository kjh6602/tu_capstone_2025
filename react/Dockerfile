# React 프론트엔드 Dockerfile
# 멀티 스테이지 빌드를 사용하여 최종 이미지 크기 최소화

# 빌드 스테이지
FROM node:18-alpine AS builder

# 작업 디렉토리 설정
WORKDIR /app

# package.json과 package-lock.json 복사
COPY package*.json ./

# 의존성 설치 (devDependencies 포함 - vite 포함)
RUN npm ci

# 소스 코드 복사
COPY . .

# React 앱 빌드
RUN npm run build

# 프로덕션 스테이지 - Nginx로 정적 파일 서빙
FROM nginx:alpine AS production

# 빌드된 파일을 Nginx 디렉토리로 복사
COPY --from=builder /app/dist /usr/share/nginx/html

# Nginx 설정 파일 복사 (나중에 생성할 예정)
COPY nginx.conf /etc/nginx/conf.d/default.conf

# Nginx 포트 노출
EXPOSE 80

# Nginx 시작
CMD ["nginx", "-g", "daemon off;"]


