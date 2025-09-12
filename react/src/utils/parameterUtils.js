// 파라미터를 AI 모델용 범위로 변환하는 함수 (이제 프론트엔드에서 이미 올바른 범위 사용)
export const convertToModelRange = (value, paramKey) => {
  // 프론트엔드에서 이미 AI 모델의 실제 범위를 사용하므로 변환 불필요
  // 단순히 값을 그대로 반환
  return parseFloat(value);
};

// 파라미터를 모델용 범위로 변환 (전체 객체)
export const convertParamsToModelRange = (params) => {
  return {
    seed1: params.seed1,
    seed2: params.seed2,
    content: params.content,
    style: params.style,
    c0: convertToModelRange(params.c0, 'c0'),
    c1: convertToModelRange(params.c1, 'c1'),
    c6: convertToModelRange(params.c6, 'c6')
  };
}; 