"""
Django Development 설정
"""

import os
from .base import *

# 개발 환경에서는 DEBUG를 True로 설정
DEBUG = True

# 개발 환경에서는 모든 호스트를 허용
ALLOWED_HOSTS = ['*']

# 데이터베이스 설정 (환경변수 사용)
DATABASES = {
    'default': {
        'ENGINE': 'django.db.backends.postgresql',
        'NAME': os.environ.get('DATABASE_NAME', 'capstone_dev'),
        'USER': os.environ.get('DATABASE_USER', 'postgres'),
        'PASSWORD': os.environ.get('DATABASE_PASSWORD', 'devpassword'),
        'HOST': os.environ.get('DATABASE_HOST', 'localhost'),  # 로컬 기본값. Docker는 compose가 'db'로 덮어씀
        'PORT': os.environ.get('DATABASE_PORT', '5432'),
    }
}

# CORS/CSRF 설정 (개발 환경용)
CORS_ALLOW_ALL_ORIGINS = True
CSRF_TRUSTED_ORIGINS = [
    'http://localhost:3000',
    'http://127.0.0.1:3000',
    'http://localhost:5173',
    'http://127.0.0.1:5173',
]

print("************** Loading Development Settings **************")
