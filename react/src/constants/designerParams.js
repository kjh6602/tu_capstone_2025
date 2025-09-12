// 디자이너 친화적 파라미터 설정 (AI 모델의 실제 범위에 맞춤)
export const DESIGNER_PARAMS = {
  c0: {
    label: "소매 길이 & 핏",
    description: "짧은 소매/타이트 ← → 긴 소매/루즈",
    min: -5.0, max: 5.0, step: 0.1
  },
  c1: {
    label: "의상 스타일",
    description: "재킷/아우터 ← → 드레스/원피스",
    min: -5.0, max: 5.0, step: 0.1
  },
  c6: {
    label: "네크라인",
    description: "개방적/낮은 목 ← → 보수적/높은 목",
    min: -3.0, max: 3.0, step: 0.1
  }
};

// 초기 파라미터 값 (각 범위의 중간값으로 설정)
export const INITIAL_PARAMS = {
  seed1: 1,
  seed2: 2,
  content: 0.5,
  style: 0.5,
  c0: 0,      // -5.0 ~ 5.0의 중간값
  c1: 0,      // -5.0 ~ 5.0의 중간값
  c6: 0       // -3.0 ~ 3.0의 중간값
};

// 기본 슬라이더 라벨
export const SLIDER_LABELS = {
  content: "구조 블렌딩",
  style: "스타일 블렌딩"
}; 