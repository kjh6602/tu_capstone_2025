# -*- coding: utf-8 -*-
"""
CPU 환경에서 실행 가능한 ClothingGAN 코드 (VSCode용)
필요한 의존성: ninja, gradio, fbpca, boto3, requests==2.23.0, urllib3==1.25.11, nltk, imageio, scikit-image 등
(필요 시 pip install 명령어를 터미널에서 실행하세요.)
"""

import os
import torch
import numpy as np
from PIL import Image
import imageio
from skimage import img_as_ubyte
import gradio as gr

# 모델 관련 모듈 (models, decomposition, config 등)
from models import get_instrumented_model
from decomposition import get_or_compute
from config import Config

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

# 진행률 표시 함수 (ipywidgets 사용)
from ipywidgets import IntProgress, HTML, VBox
from IPython.display import display

def log_progress(sequence, every=1, size=None, name='Items'):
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
    if is_iterator:
        progress = IntProgress(min=0, max=1, value=1)
        progress.bar_style = 'info'
    else:
        progress = IntProgress(min=0, max=size, value=0)
        label = HTML()
        box = VBox(children=[label, progress])
        display(box)

    index = 0
    try:
        for index, record in enumerate(sequence, 1):
            if index == 1 or index % every == 0:
                if is_iterator:
                    label.value = f'{name}: {index} / ?'
                else:
                    progress.value = index
                    label.value = f'{name}: {index} / {size}'
            yield record
    except Exception as e:
        progress.bar_style = 'danger'
        raise e
    else:
        progress.bar_style = 'success'
        progress.value = index
        label.value = f"{name}: {index}"

# 방향 관련 함수들
def name_direction(sender):
    if not text.value:
        print('Please name the direction before saving')
        return
    if num in named_directions.values():
        target_key = list(named_directions.keys())[list(named_directions.values()).index(num)]
        print(f'Direction already named: {target_key}')
        print('Overwriting...')
        del(named_directions[target_key])
    named_directions[text.value] = [num, start_layer.value, end_layer.value]
    save_direction(random_dir, text.value)
    for item in named_directions:
        print(item, named_directions[item])

def save_direction(direction, filename):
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
    model.truncation = truncation
    if w is None:
        w = model.sample_latent(1, seed=seed).detach().cpu().numpy()
        w = [w] * model.get_max_latents()
    else:
        w = [np.expand_dims(x, 0) for x in w]

    for l in range(start, end):
        for i in range(len(directions)):
            w[l] = w[l] + directions[i] * distances[i] * scale
    # CPU에서는 torch.cuda.empty_cache() 불필요
    out = model.sample_np(w)
    final_im = Image.fromarray((out * 255).astype(np.uint8)).resize((500, 500), Image.LANCZOS)
    if save is not None:
        print(f"Saving image as out/{seed}_{save:05}.png")
        final_im.save(f'out/{seed}_{save:05}.png')
    if disp:
        final_im.show()
    return final_im

def generate_mov(seed, truncation, direction_vec, scale, layers, n_frames, out_name='out', noise_spec=None, loop=True):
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
    # 파라미터 정리
    params = {
        'c0': c0, 'c1': c1, 'c2': c2, 'c3': c3, 
        'c4': c4, 'c5': c5, 'c6': c6
    }
    
    # 검증 및 경고 수집
    validation_warnings = validate_clothing_params(params)
    quality_warnings = basic_quality_check(params)
    all_warnings = validation_warnings + quality_warnings
    
    # 파라미터 제한 (선택적)
    # constrained_params = constrain_to_realistic_range(params)
    
    # 기본 이미지 생성 함수 호출
    input_im, generated_im = generate_image(
        seed1, seed2, content, style, truncation, 
        c0, c1, c2, c3, c4, c5, c6, start_layer, end_layer
    )
    
    return input_im, generated_im, all_warnings

def generate_image(seed1, seed2, content, style, truncation, c0, c1, c2, c3, c4, c5, c6, start_layer, end_layer):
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

# Gradio UI 구성
slider_max_val = 20
slider_min_val = -20

truncation_slider = gr.Slider(
    minimum=0, maximum=1, value=0.5, label="Truncation", visible=False)
start_layer_input = gr.Number(value=0, label="Start Layer", visible=False)
end_layer_input = gr.Number(value=14, label="End Layer", visible=False)
seed1_input = gr.Number(value=0, label="Seed 1")
seed2_input = gr.Number(value=0, label="Seed 2")
content_slider = gr.Slider(label="Structure", minimum=0, maximum=1, value=0.5)
style_slider = gr.Slider(label="Style", minimum=0, maximum=1, value=0.5)
c0_slider = gr.Slider(label="Sleeve & Size", minimum=slider_min_val, maximum=slider_max_val,value=0)
c1_slider = gr.Slider(label="Dress - Jacket", minimum=slider_min_val, maximum=slider_max_val, value=0)
c2_slider = gr.Slider(label="Female Coat", minimum=slider_min_val, maximum=slider_max_val, value=0,visible=False)
c3_slider = gr.Slider(label="Coat", minimum=slider_min_val, maximum=slider_max_val, value=0, visible=False)
c4_slider = gr.Slider(label="Graphics", minimum=slider_min_val, maximum=slider_max_val, value=0, visible = False)
c5_slider = gr.Slider(label="Dark", minimum=slider_min_val, maximum=slider_max_val, value=0, visible = False)
c6_slider = gr.Slider(label="Less Cleavage", minimum=slider_min_val, maximum=slider_max_val, value=0)

inputs = [
    seed1_input, seed2_input, content_slider, style_slider, truncation_slider,
    c0_slider, c1_slider, c2_slider, c3_slider, c4_slider, c5_slider, c6_slider,
    start_layer_input, end_layer_input
]

# Gradio 인터페이스 실행 (웹 브라우저에서 실행됨)
if __name__ == "__main__":
    # 검증 로직이 포함된 함수를 사용
    gr.Interface(generate_image_with_validation, inputs, ["image", "image"], live=True, title="ClothingGAN - 디자이너 친화적").launch()

