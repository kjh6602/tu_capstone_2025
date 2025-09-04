# Gunicorn 설정 파일
import multiprocessing
import os

# 서버 소켓
bind = "0.0.0.0:8000"
backlog = 2048

# 워커 프로세스
workers = 2  # ClothingGAN 때문에 메모리 절약
worker_class = "sync"
worker_connections = 1000
timeout = 300  # ClothingGAN 로딩 시간 증가
keepalive = 2
max_requests = 1000
max_requests_jitter = 50

# 로깅
accesslog = "-"  # stdout
errorlog = "-"   # stderr
loglevel = "info"
access_log_format = '%(h)s %(l)s %(u)s %(t)s "%(r)s" %(s)s %(b)s "%(f)s" "%(a)s" %(D)s'

# 프로세스 네이밍
proc_name = "capstone_django"

# 보안
limit_request_line = 4094
limit_request_fields = 100
limit_request_field_size = 8190

# 서버 메커니즘
preload_app = False  # ClothingGAN 메모리 문제 해결
daemon = False
pidfile = "/tmp/gunicorn.pid"
user = None
group = None
tmp_upload_dir = None

# SSL (HTTPS 사용시)
keyfile = os.environ.get('SSL_KEYFILE')
certfile = os.environ.get('SSL_CERTFILE')

# 개발환경에서는 더 빠른 재시작을 위한 설정
if os.environ.get('DEBUG', 'False').lower() == 'true':
    reload = True
    workers = 1



