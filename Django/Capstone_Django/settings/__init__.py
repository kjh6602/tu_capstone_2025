# Settings 패키지
# DJANGO_SETTINGS_MODULE로 development/production을 직접 지정하지 않은 경우
# (예: 로컬에서 python manage.py runserver) 기본으로 development 설정을 사용
import os

_env = os.environ.get('DJANGO_ENV', 'development')

if _env == 'production':
    from .production import *
else:
    from .development import *
