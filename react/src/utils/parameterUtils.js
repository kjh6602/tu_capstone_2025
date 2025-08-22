// 파라미터를 AI 모델용 범위로 변환하는 함수
export const convertToModelRange = (value, paramKey) => {
  const modelRanges = {
    c0: { min: -5, max: 5 },    // 안전한 범위로 제한
    c1: { min: -5, max: 5 },    
    c6: { min: -3, max: 3 }     // 더 보수적인 범위
  };
  
  if (modelRanges[paramKey]) {
    const range = modelRanges[paramKey];
    // 0~10을 모델 범위로 선형 매핑
    return ((value / 10) * (range.max - range.min)) + range.min;
  }
  return value;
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