# TU Capstone 2025 프로젝트 구조 분석

이 문서는 `tu_capstone_2025` 프로젝트의 전체적인 구조와 각 디렉토리 및 파일의 역할을 설명합니다.

## 1. 프로젝트 개요

이 프로젝트는 **React**를 사용한 프론트엔드, **Django**를 사용한 백엔드, 그리고 **ClothingGAN**을 활용한 AI 모델이 **Docker**를 통해 통합된 풀스택 웹 애플리케이션입니다. **Nginx**가 리버스 프록시 역할을 수행하여 사용자 요청을 적절한 서비스로 라우팅합니다.

## 2. 주요 디렉토리 및 역할

### 1) `react/` (프론트엔드)

- **역할**: 사용자가 직접 상호작용하는 웹 애플리케이션의 UI(사용자 인터페이스)를 담당합니다.
- **기술 스택**: [React](https://reactjs.org/), [Vite](https://vitejs.dev/)를 사용한 모던 JavaScript 개발 환경입니다.
- **주요 파일**:
    - `package.json`: 프로젝트 정보 및 의존성 관리.
    - `vite.config.js`: Vite 빌드 및 개발 서버 설정.
    - `src/`: 실제 React 컴포넌트, 스타일, 로직이 포함된 소스 코드 디렉토리.
    - `Dockerfile.dev`: 개발 환경용 Docker 컨테이너 설정.

### 2) `Django/` (백엔드)

- **역할**: 데이터 처리, 비즈니스 로직, API 제공 등 서버 사이드 기능을 담당합니다. 프론트엔드와 AI 모델을 연결하는 다리 역할을 합니다.
- **기술 스택**: [Django](https://www.djangoproject.com/) (Python 웹 프레임워크).
- **주요 디렉토리 (Apps)**:
    - `Capstone_Django/`: 프로젝트의 메인 설정(settings.py) 및 URL 라우팅(urls.py)을 관리합니다.
    - `accounts/`: 사용자 인증, 회원가입 등 계정 관련 기능을 처리합니다.
    - `generator/`: ClothingGAN 모델을 호출하여 이미지를 생성하는 API를 제공합니다.
    - `colorai/`, `palette/`: 색상 추천, 팔레트 생성 등 AI 기반 색상 관련 기능을 담당하는 것으로 보입니다.
    - `blog/`: 블로그 또는 게시판 기능을 위한 앱입니다.
- **주요 파일**:
    - `manage.py`: Django 프로젝트 관리 스크립트.
    - `requirements.txt`: Python 의존성 목록.
    - `gunicorn.conf.py`: Gunicorn WSGI 서버 설정.
    - `Dockerfile`: 프로덕션 환경용 Docker 컨테이너 설정.

### 3) `ClothingGAN/` 및 `e4e/` (AI 모델)

- **역할**: 프로젝트의 핵심 기능인 의류 이미지 생성을 담당하는 AI 모델 및 관련 코드입니다.
- **`ClothingGAN/`**:
    - StyleGAN, BigGAN 등을 기반으로 한 의류 생성 모델로 보입니다.
    - `clothing.py`, `estimators.py`, `generate_data.py` 등 모델 학습 및 데이터 생성과 관련된 파일들이 포함되어 있습니다.
- **`e4e/`**:
    - 'Encoder for StyleGAN'의 약자로, 기존 이미지를 StyleGAN의 잠재 공간(latent space)으로 인코딩하는 역할을 할 가능성이 높습니다. (예: 이미지 기반 의류 추천/수정 기능)

### 4) `nginx/` 및 Docker 관련 파일 (인프라)

- **역할**: 전체 애플리케이션을 안정적으로 실행하고 배포하기 위한 인프라를 구성합니다.
- **`docker-compose.yml`**: `react`, `django`, `nginx` 등 여러 서비스(컨테이너)를 정의하고 한 번에 실행/관리하기 위한 파일입니다.
- **`nginx/nginx.conf`**:
    - 리버스 프록시 서버 설정 파일입니다.
    - 사용자 요청(e.g., `mydomain.com/api/*`)을 Django 백엔드로 전달하고, 그 외의 요청은 React 프론트엔드로 전달하는 라우팅 규칙을 정의합니다.
    - SSL/TLS (HTTPS) 설정도 포함될 수 있습니다.
- **`.dockerignore`, `.gitignore`**: Docker 이미지 빌드 또는 Git 커밋 시 불필요한 파일을 제외하는 규칙을 정의합니다.

### 5) 최상위 디렉토리 파일 및 `scripts/`

- `requirements.txt`: 프로젝트 전반(주로 AI 모델)에 필요한 Python 패키지 목록일 수 있습니다.
- `start-server.bat`: Windows 환경에서 개발 서버를 쉽게 실행하기 위한 배치 스크립트입니다.
- `scripts/`: `backup.sh`, `restore.sh` 등 서버 운영 및 유지보수를 위한 쉘 스크립트가 포함되어 있습니다.

## 3. 전체적인 작동 흐름 (예상)

1.  사용자가 웹 브라우저를 통해 사이트에 접속합니다.
2.  **Nginx**는 요청을 받아 **React** 애플리케이션을 사용자에게 보여줍니다.
3.  사용자가 UI에서 '이미지 생성' 버튼을 클릭합니다.
4.  **React**는 백엔드 API (e.g., `/api/generate/`)로 요청을 보냅니다.
5.  **Nginx**는 `/api/`로 시작하는 이 요청을 **Django** 서버로 전달합니다.
6.  **Django**의 `generator` 앱이 요청을 받아, **ClothingGAN** 모델을 사용하여 이미지를 생성합니다.
7.  생성된 이미지 정보가 **Django**를 통해 **React**로 다시 전달됩니다.
8.  **React**는 받은 정보를 화면에 렌더링하여 사용자에게 최종 결과를 보여줍니다.
