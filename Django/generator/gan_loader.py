# generator/gan_loader.py
import os
import sys
import numpy as np
import torch
from pathlib import Path

# ClothingGAN 경로 추가
# 이 파일(gan_loader.py)의 위치를 기준으로 ClothingGAN 폴더의 절대 경로를 계산
# Django/generator/gan_loader.py -> Django/ -> tu_capstone_2025/
current_dir = Path(__file__).parent 
django_dir = current_dir.parent
root_dir = django_dir.parent
clothing_gan_path = root_dir / 'ClothingGAN'
sys.path.append(str(clothing_gan_path))

from ClothingGAN.models import get_instrumented_model
from ClothingGAN.config import Config

# --- 설정값 ---
# decomposition.py 와 clothing.py 를 참조하여 설정값 구성
MODEL_NAME = 'stylegan2-lookbook'
LAYER_KEY = 'style'
OUTPUT_CLASS = 'lookbook'
COMPONENTS = 80
N_SAMPLES = 300000
USE_W_SPACE = True

DEVICE = torch.device('cpu')

def get_npz_path():
    """ .npz 캐시 파일의 경로를 생성 """
    w_str = '_w' if USE_W_SPACE else ''
    # 예: stylegan2-lookbook_style_ipca_c80_n300000_w.npz
    filename = f'{MODEL_NAME.lower()}-{OUTPUT_CLASS.replace(" ", "_")}_{LAYER_KEY.lower()}_ipca_c{COMPONENTS}_n{N_SAMPLES}{w_str}.npz'
    
    # clothing.py의 위치를 기준으로 cache 폴더 경로 설정
    # 이 경로는 ClothingGAN 폴더 내에 있어야 함
    cache_dir = clothing_gan_path / 'cache' / 'components'
    return cache_dir / filename

def load_gan_components():
    """
    GAN 모델과 pre-computed latent directions (.npz 파일)을 로드하는 함수.
    서버 시작 시 한 번만 호출되어야 합니다.
    """
    print("--- GAN 모델 및 데이터 로딩 시작 ---")
    try:
        # 1. 모델(InstrumentedModel) 로드
        print(f"모델 로딩: {MODEL_NAME}")
        instrumented_model = get_instrumented_model(MODEL_NAME, OUTPUT_CLASS, LAYER_KEY, DEVICE)
        model = instrumented_model.model
        if USE_W_SPACE:
            model.use_w()
        
        # 2. .npz 캐시 파일 로드
        npz_path = get_npz_path()
        print(f".npz 파일 로딩: {npz_path}")
        if not npz_path.is_file():
            raise FileNotFoundError(f"캐시 파일을 찾을 수 없습니다: {npz_path}\n decomposition.py를 먼저 실행하여 캐시를 생성해야 할 수 있습니다.")
        
        data = np.load(npz_path)
        
        # 3. latent directions 추출
        latent_dirs = data['lat_comp']
        print(f"Latent directions 로드 완료. Shape: {latent_dirs.shape}")
        
        print("--- GAN 모델 및 데이터 로딩 성공 ---")
        return model, latent_dirs

    except Exception as e:
        print(f"[ERROR] GAN 로딩 중 심각한 오류 발생: {e}")
        # 로딩 실패 시, None을 반환하여 앱의 다른 부분에서 오류를 인지하게 함
        return None, None

# --- 모듈 레벨에서 로더 실행 ---
# Django가 시작될 때 이 코드가 실행되어 모델과 데이터를 메모리에 올립니다.
LOADED_MODEL, LOADED_DIRS = load_gan_components()
