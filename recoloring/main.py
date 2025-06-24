from PIL import Image
from palette import *
from util import *
import random
from transfer import *
import time

def main():
    # 1) 처리할 이미지 파일 경로를 사용자에게 입력받음
    img_name = input("처리할 이미지 파일 경로를 입력하세요: ").strip()
    try:
        img = Image.open(img_name)
    except Exception as e:
        print(f"이미지를 열 수 없습니다: {e}")
        return
    print(img_name, img.format, img.size, img.mode)

    t1 = time.time()
    # 2) Lab 색공간으로 변환
    lab = rgb2lab(img)

    # 3) K-means로 팔레트(means) 추출
    colors = lab.getcolors(img.width * img.height)
    bins = {pixel: count for count, pixel in colors}
    bins = sample_bins(bins)

    k_palettes = 7
    means, _ = k_means(bins, k=k_palettes, init_mean=True)
    print('Finish building Palettes')

    # 4) 임의의 목표 팔레트 생성 (테스트용)
    modified_p = [random.sample(range(255), 3) for _ in range(k_palettes)]

    # 5) 샘플 색 그리드 및 RBF 가중치 계산
    sample_level = 16
    sample_colors = sample_RGB_color(sample_level)
    sample_weight_map = rbf_weights(means, sample_colors)
    print('Finish calculating weights')

    # 6) 컬러 전송 (GrabCut 마스크 적용)
    rgb = img.convert('RGB')
    result = img_color_transfer(
        lab, means, means,
        sample_weight_map, sample_colors, sample_level,
        orig_rgb=rgb,          # 사용자 입력 이미지
        grabcut_iters=5        # GrabCut 반복 횟수
    )

    # 7) 결과 저장 및 처리 시간 출력
    result.save('result.png')
    t2 = time.time()
    print('Total time: {:.2f} sec'.format(t2 - t1))

if __name__ == '__main__':
    main()