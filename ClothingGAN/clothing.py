# -*- coding: utf-8 -*-
"""
Docker + Nginx + WSGI 환경에서 실행 가능한 ClothingGAN 코드
Django 통합용 최적화 버전
"""

import os
import torch
import numpy as np
from PIL import Image
import imageio
from skimage import img_as_ubyte
import warnings

# 모델 관련 모듈 (절대 import로 변경)
from ClothingGAN.models import get_instrumented_model
from ClothingGAN.decomposition import get_or_compute
from ClothingGAN.config import Config

# CPU 환경에서 실행하도록 설정
device = torch.device('cpu')
torch.autograd.set_grad_enabled(False)
torch.backends.cudnn.benchmark = False

# 모델 설정 및 로드
selected_model = 'lookbook'
config = Config(
    model='StyleGAN2',
    layer='style',
    output_class=selected_model,
    components=80,
    use_w=True,
    batch_size=5_000,
)

try:
    inst = get_instrumented_model(config.model, config.output_class, config.layer, device, use_w=config.use_w)
    path_to_components = get_or_compute(config, inst)
    model = inst.model

    # latent component 로드
    comps = np.load(path_to_components)
    lst = comps.files
    latent_dirs = []
    latent_stdevs = []
    load_activations = False

    for item in lst:
        if load_activations:
            if item == 'act_comp':
                for i in range(comps[item].shape[0]):
                    latent_dirs.append(comps[item][i])
            if item == 'act_stdev':
                for i in range(comps[item].shape[0]):
                    latent_stdevs.append(comps[item][i])
        else:
            if item == 'lat_comp':
                for i in range(comps[item].shape[0]):
                    latent_dirs.append(comps[item][i])
            if item == 'lat_stdev':
                for i in range(comps[item].shape[0]):
                    latent_stdevs.append(comps[item][i])

    # 모델 로딩 성공
    MODEL_LOADED = True
    print("[DEBUG] ClothingGAN 모델 로딩 성공")

except Exception as e:
    print(f"[WARNING] ClothingGAN 모델 로딩 실패: {e}")
    MODEL_LOADED = False
    # 더미 데이터로 초기화
    latent_dirs = [np.zeros(512) for _ in range(7)]
    latent_stdevs = [1.0 for _ in range(7)]

# 간단한 진행률 표시 함수 (Jupyter 의존성 제거)
def log_progress(sequence, every=1, size=None, name='Items'):
    """간단한 진행률 표시 (Jupyter 의존성 없음)"""
    is_iterator = False
    if size is None:
        try:
            size = len(sequence)
        except TypeError:
            is_iterator = True
        if size is not None:
            if every is None:
                every = 1 if size <= 200 else int(size / 200)
        else:
            assert every is not None, 'sequence is iterator, set every'
    
    index = 0
    try:
        for index, record in enumerate(sequence, 1):
            if index == 1 or index % every == 0:
                if is_iterator:
                    print(f'{name}: {index} / ?')
                else:
                    print(f'{name}: {index} / {size}')
            yield record
    except Exception as e:
        print(f"Error in {name}: {e}")
        raise e
    else:
        print(f"{name}: {index} completed")

# 방향 관련 함수들 (미정의 변수 제거)
def save_direction(direction, filename):
    """방향 저장 함수"""
    filename += ".npy"
    np.save(filename, direction, allow_pickle=True, fix_imports=True)
    print(f'Latent direction saved as {filename}')

def mix_w(w1, w2, content, style):
    for i in range(0, 5):
        w2[i] = w1[i] * (1 - content) + w2[i] * content
    for i in range(5, 16):
        w2[i] = w1[i] * (1 - style) + w2[i] * style
    return w2

def display_sample_pytorch(seed, truncation, directions, distances, scale, start, end, w=None, disp=True, save=None, noise_spec=None):
    """이미지 생성 및 표시 함수"""
    if not MODEL_LOADED:
        # 모델이 로드되지 않은 경우 더미 이미지 반환
        dummy_array = np.full((200, 200, 3), [255, 0, 0], dtype=np.uint8)
        return Image.fromarray(dummy_array)
    
    model.truncation = truncation
    if w is None:
        w = model.sample_latent(1, seed=seed).detach().cpu().numpy()
        w = [w] * model.get_max_latents()
    else:
        w = [np.expand_dims(x, 0) for x in w]

    for l in range(start, end):
        for i in range(len(directions)):
            w[l] = w[l] + directions[i] * distances[i] * scale
    
    out = model.sample_np(w)
    final_im = Image.fromarray((out * 255).astype(np.uint8)).resize((500, 500), Image.LANCZOS)
    
    if save is not None:
        print(f"Saving image as out/{seed}_{save:05}.png")
        final_im.save(f'out/{seed}_{save:05}.png')
    
    return final_im

def generate_mov(seed, truncation, direction_vec, scale, layers, n_frames, out_name='out', noise_spec=None, loop=True):
    """동영상 생성 함수"""
    if not MODEL_LOADED:
        print("[WARNING] 모델이 로드되지 않아 동영상 생성 불가")
        return
    
    if not os.path.exists('out'):
        os.makedirs('out')
    
    movieName = f'out/{out_name}.mp4'
    offset = -10
    step = 20 / n_frames
    imgs = []
    
    for i in log_progress(range(n_frames), name="Generating frames"):
        print(f'\r{i} / {n_frames}', end='')
        w = model.sample_latent(1, seed=seed).cpu().numpy()
        model.truncation = truncation
        w = [w] * model.get_max_latents()
        
        for l in layers:
            if l < model.get_max_latents():
                w[l] = w[l] + direction_vec * offset * scale
        
        out = model.sample_np(w)
        imgs.append(out)
        offset += step
    
    if loop:
        imgs += imgs[::-1]
    
    with imageio.get_writer(movieName, mode='I') as writer:
        for image in log_progress(list(imgs), name="Creating animation"):
            writer.append_data(img_as_ubyte(image))

# 의미론적 방향 설정 (디자이너 친화적)
SEMANTIC_DIRECTIONS = {
    'c0': {
        'name': '소매 길이 & 핏',
        'safe_range': (-5.0, 5.0),
        'description': '소매 길이와 의상의 전체적인 핏을 조절합니다'
    },
    'c1': {
        'name': '의상 스타일',
        'safe_range': (-5.0, 5.0),
        'description': '재킷/아우터 스타일과 드레스/원피스 스타일 사이를 조절합니다'
    },
    'c6': {
        'name': '네크라인',
        'safe_range': (-3.0, 3.0),
        'description': '목선의 높이와 노출 정도를 조절합니다'
    }
}

def validate_clothing_params(params):
    """의상 생성 파라미터 검증"""
    warnings = []
    
    # 극단값 체크
    extreme_params = []
    for key, value in params.items():
        if key in SEMANTIC_DIRECTIONS:
            safe_min, safe_max = SEMANTIC_DIRECTIONS[key]['safe_range']
            if abs(value) > abs(safe_max * 0.8):  # 안전 범위의 80% 이상
                extreme_params.append(f"{SEMANTIC_DIRECTIONS[key]['name']}({value:.1f})")
    
    if len(extreme_params) >= 2:
        warnings.append(f"⚠️ 여러 극단값 조합: {', '.join(extreme_params)}. 의상이 아닌 결과가 나올 수 있습니다.")
    
    # 특정 조합 체크
    if params.get('c0', 0) > 3 and params.get('c6', 0) > 2:
        warnings.append("⚠️ 긴 소매와 낮은 네크라인 조합은 부자연스러울 수 있습니다.")
    
    return warnings

def constrain_to_realistic_range(params):
    """파라미터를 현실적인 범위로 제한"""
    constrained = {}
    for key, value in params.items():
        if key in SEMANTIC_DIRECTIONS:
            safe_min, safe_max = SEMANTIC_DIRECTIONS[key]['safe_range']
            constrained[key] = max(safe_min, min(safe_max, value))
        else:
            constrained[key] = value
    return constrained

def basic_quality_check(params):
    """기본적인 품질 체크"""
    warnings = []
    
    # 매우 극단적인 값들 체크
    for key, value in params.items():
        if key in ['c0', 'c1'] and abs(value) > 4:
            warnings.append(f"⚠️ {SEMANTIC_DIRECTIONS[key]['name']} 값이 매우 극단적입니다.")
        elif key == 'c6' and abs(value) > 2.5:
            warnings.append(f"⚠️ {SEMANTIC_DIRECTIONS[key]['name']} 값이 극단적입니다.")
    
    return warnings

def generate_image_with_validation(seed1, seed2, content, style, truncation, c0, c1, c2, c3, c4, c5, c6, start_layer, end_layer):
    """검증 로직이 포함된 이미지 생성 함수"""
    if not MODEL_LOADED:
        # 모델이 로드되지 않은 경우 더미 이미지 반환
        dummy_array = np.full((200, 200, 3), [255, 0, 0], dtype=np.uint8)
        dummy_im = Image.fromarray(dummy_array)
        return dummy_im, dummy_im, ["⚠️ ClothingGAN 모델이 로드되지 않았습니다."]
    
    # 파라미터 정리
    params = {
        'c0': c0, 'c1': c1, 'c2': c2, 'c3': c3, 
        'c4': c4, 'c5': c5, 'c6': c6
    }
    
    # 검증 및 경고 수집
    validation_warnings = validate_clothing_params(params)
    quality_warnings = basic_quality_check(params)
    all_warnings = validation_warnings + quality_warnings
    
    # 기본 이미지 생성 함수 호출
    input_im, generated_im = generate_image(
        seed1, seed2, content, style, truncation, 
        c0, c1, c2, c3, c4, c5, c6, start_layer, end_layer
    )
    
    return input_im, generated_im, all_warnings

def generate_image(seed1, seed2, content, style, truncation, c0, c1, c2, c3, c4, c5, c6, start_layer, end_layer):
    """메인 이미지 생성 함수"""
    if not MODEL_LOADED:
        # 모델이 로드되지 않은 경우 더미 이미지 반환
        dummy_array = np.full((200, 200, 3), [255, 0, 0], dtype=np.uint8)
        dummy_im = Image.fromarray(dummy_array)
        return dummy_im, dummy_im
    
    seed1 = int(seed1)
    seed2 = int(seed2)
    scale = 1
    params = {
        'c0': c0,
        'c1': c1,
        'c2': c2,
        'c3': c3,
        'c4': c4,
        'c5': c5,
        'c6': c6
    }
    param_indexes = {
        'c0': 0,
        'c1': 1,
        'c2': 2,
        'c3': 3,
        'c4': 4,
        'c5': 5,
        'c6': 6
    }
    directions = []
    distances = []
    
    for k, v in params.items():
        directions.append(latent_dirs[param_indexes[k]])
        distances.append(v)
    
    w1 = model.sample_latent(1, seed=seed1).detach().cpu().numpy()
    w1 = [w1] * model.get_max_latents()
    im1 = model.sample_np(w1)
    
    w2 = model.sample_latent(1, seed=seed2).detach().cpu().numpy()
    w2 = [w2] * model.get_max_latents()
    im2 = model.sample_np(w2)
    
    combined_im = np.concatenate([im1, im2], axis=1)
    input_im = Image.fromarray((combined_im * 255).astype(np.uint8))
    
    mixed_w = mix_w(w1, w2, content, style)
    generated_im = display_sample_pytorch(seed1, truncation, directions, distances, scale, int(start_layer), int(end_layer), w=mixed_w, disp=False)
    
    return input_im, generated_im

# Django 환경에서는 Gradio UI 코드 제거
# if __name__ == "__main__": 블록 제거

