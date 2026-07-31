# SynThread_👕 Fashion Platform

디자이너에게 다양한 시각 및 편리한 편집 기능을 제공하여 의류 디자인 시 발생하는 시간적 비용을 줄이고, 여러 기능을 통해 시장성 파악 또한 가능하게 해주는 웹서비스 플랫폼

## 주요 기능

### 1. StyleGAN2 기반 의류 디자인 생성·편집

두 의류 디자인의 잠재 벡터(latent vector)를 선형 보간해 새로운 디자인을 합성한다.
StyleGAN2의 layer-wise 특성을 활용해 저층 레이어(0-4)는 실루엣·구조(Structure), 고층 레이어(5-15)는 질감·세부(Style)에 대응시켜 "뼈대는 A, 질감은 B" 방식의 분리 제어가 가능하다.

- **속성 편집**: 잠재 공간(W)을 PCA로 분해해 얻은 주성분 방향(latent direction)을 슬라이더로 조작 — 소매·기장, 드레스↔재킷 등 속성별 변형
- **Truncation 조절**: 품질(현실성)과 다양성 간 균형 제어

### 2. 팔레트 기반 색상 편집 (리컬러링)

이미지에서 대표 색상 팔레트를 추출하고, 팔레트 색을 바꾸면 이미지 전체 색상이 자연스럽게 재매핑되는 실시간 색 전이 파이프라인.

- **팔레트 추출**: CIE Lab 색 공간에서 K-means로 대표색 K개(3-7)와 가중치 산출
- **색 전이**: RGB 공간을 균등 분할한 4,096개 샘플 색에 RBF(Gaussian) 가중치를 사전 구축 → 휘도(L)는 구간 선형 보간, 색상/채도(a,b)는 팔레트 벡터 차만큼 평행 이동, 격자 삼선형 보간으로 실시간 적용 (원단 질감·조명 유지)
- **배경 보존**: GrabCut 전경 마스크로 의류 영역만 색 변환하고 배경 픽셀은 원본 유지
- **자동 팔레트**: 색채 조화 템플릿(i, L, mirror-L, V 등) 기반 Hue 조정 + 가우시안 완화
- **스타일 전이**: 다른 이미지에서 추출한 팔레트를 현재 이미지에 반영

### 3. 카탈로그 · 커뮤니티

- 생성한 디자인/팔레트를 저장·분류·공유하는 카탈로그 (컬렉션, 좋아요)
- 디자인 게시 및 피드백 교환 커뮤니티 게시판
- JWT 기반 회원가입/로그인

## 기술 스택

| 구분 | 기술 |
|---|---|
| Frontend | React 19 + Vite, MUI |
| Backend | Django 5 + DRF, JWT 인증 |
| AI | PyTorch, StyleGAN2 (GANSpace 기반 latent 편집), OpenCV |
| DB / 배포 | PostgreSQL, Docker + nginx + gunicorn |

## 폴더 구조

```
├─ GAN/               # AI 엔진 (StyleGAN2 lookbook 모델 + latent 편집)
│  ├─ clothing.py     #   이미지 생성/혼합/속성편집 진입점 (generate_image)
│  ├─ decomposition.py#   latent 공간 PCA 분석 → 편집 방향 추출
│  ├─ models/         #   모델 래퍼 + 체크포인트(stylegan2_lookbook_512.pt)
│  └─ cache/          #   PCA 성분 캐시 (재계산 방지, 삭제 금지)
├─ Django/            # 백엔드 API
│  ├─ accounts/       #   회원가입/로그인 (JWT)
│  ├─ generator/      #   AI 이미지 생성 API (GAN 모듈 lazy loading)
│  ├─ color_ai/       #   리컬러링 알고리즘 (K-means 팔레트 + 색 변환)
│  ├─ colorai/        #   리컬러링 API
│  ├─ palette/        #   팔레트 저장/공유 CRUD
│  └─ blog/           #   커뮤니티
├─ react/             # 프론트엔드 (Vite dev 서버가 API를 8000으로 프록시)
├─ e4e/               # (진행 중) 실사 이미지 → latent 인코더 학습
└─ docker-compose.yml # 배포 구성 (nginx + Django + PostgreSQL)
```

## 로컬 실행

```bash
# 0) 사전 준비: Python 3.12, Node 18+, PostgreSQL 실행 중
python -m venv venv
venv\Scripts\activate            # Windows
pip install -r requirements.txt

# 1) 백엔드 (Django/ 폴더에서)
#    DB 접속 정보를 환경변수로 지정 (PowerShell 예시)
$env:DATABASE_HOST="localhost"; $env:DATABASE_NAME="datadb"
$env:DATABASE_USER="이름"; $env:DATABASE_PASSWORD="비밀번호"
python manage.py migrate
python manage.py runserver       # http://127.0.0.1:8000

# 2) 프론트엔드 (react/ 폴더, 새 터미널)
npm install
npm run dev                      # http://localhost:5173 접속
```

- 처음 AI 생성 요청 시 모델 로딩으로 수십 초 걸릴 수 있음 (CPU)


## DEMO
img width="873" height="460" alt="Image" src="https://github.com/user-attachments/assets/4d8065a3-115a-4f50-b906-13445dcc5107"