import { useState } from 'react';

export const useHomePage = () => {
  // 3D 회전 상태
  const [heroContentRotation, setHeroContentRotation] = useState({ x: 0, y: 0 });
  const [heroImageRotation, setHeroImageRotation] = useState({ x: 0, y: 0 });
  const [featureRotations, setFeatureRotations] = useState({});

  // 3D 회전 계산 함수
  const calculateRotation = (e) => {
    // 더 강화된 null 체크
    if (!e || !e.currentTarget || !e.currentTarget.getBoundingClientRect) {
      return { x: 0, y: 0 };
    }

    try {
      const rect = e.currentTarget.getBoundingClientRect();
      if (!rect) {
        return { x: 0, y: 0 };
      }
      
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;
      const centerX = rect.width / 2;
      const centerY = rect.height / 2;
      const rotateX = ((y - centerY) / centerY) * 10;
      const rotateY = ((x - centerX) / centerX) * 10;
      return { x: -rotateX, y: rotateY };
    } catch (error) {
      // 에러 발생 시 기본값 반환
      return { x: 0, y: 0 };
    }
  };

  // Hero Content 마우스 이벤트
  const handleHeroContentMouseMove = (e) => {
    if (!e) return;
    const rotation = calculateRotation(e);
    setHeroContentRotation(rotation);
  };
  const handleHeroContentMouseLeave = () => setHeroContentRotation({ x: 0, y: 0 });

  // Hero Image 마우스 이벤트
  const handleHeroImageMouseMove = (e) => {
    if (!e) return;
    const rotation = calculateRotation(e);
    setHeroImageRotation(rotation);
  };
  const handleHeroImageMouseLeave = () => setHeroImageRotation({ x: 0, y: 0 });

  // Feature Card 마우스 이벤트
  const handleFeatureMouseMove = (e, id) => {
    if (!e || !id) return;
    const rotation = calculateRotation(e);
    setFeatureRotations((prev) => ({ ...prev, [id]: rotation }));
  };
  const handleFeatureMouseLeave = (id) => {
    if (!id) return;
    setFeatureRotations((prev) => ({ ...prev, [id]: { x: 0, y: 0 } }));
  };

  return {
    // 상태
    heroContentRotation,
    heroImageRotation,
    featureRotations,

    // 이벤트 핸들러
    handleHeroContentMouseMove,
    handleHeroContentMouseLeave,
    handleHeroImageMouseMove,
    handleHeroImageMouseLeave,
    handleFeatureMouseMove,
    handleFeatureMouseLeave
  };
}; 