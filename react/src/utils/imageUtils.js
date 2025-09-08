// 의상 컬렉션 아이템에서 이미지 URL 추출하는 함수
export const getClothingImageUrl = (item) => {
  console.log('의상 아이템에서 URL 추출 시도:', item);
  
  if (!item) {
    console.log('아이템이 없습니다');
    return '/placeholder-image.svg';
  }
  
  // 다양한 경로에서 이미지 URL 찾기
  let imageUrl = null;
  
  // 1. item.image_url (직접)
  if (item.image_url) {
    imageUrl = item.image_url;
    console.log('item.image_url에서 찾음:', imageUrl);
  }
  // 2. item.image_data.image_url (AI 생성 이미지)
  else if (item.image_data?.image_url) {
    imageUrl = item.image_data.image_url;
    console.log('item.image_data.image_url에서 찾음:', imageUrl);
  }
  // 3. item.image.image_url (중첩 객체)
  else if (item.image?.image_url) {
    imageUrl = item.image.image_url;
    console.log('item.image.image_url에서 찾음:', imageUrl);
  }
  // 4. item.image.url (다른 필드명)
  else if (item.image?.url) {
    imageUrl = item.image.url;
    console.log('item.image.url에서 찾음:', imageUrl);
  }
  // 5. item.image.src (또 다른 필드명)
  else if (item.image?.src) {
    imageUrl = item.image.src;
    console.log('item.image.src에서 찾음:', imageUrl);
  }
  // 6. item.url (직접 url)
  else if (item.url) {
    imageUrl = item.url;
    console.log('item.url에서 찾음:', imageUrl);
  }
  
  if (!imageUrl) {
    console.log('이미지 URL을 찾을 수 없습니다. 사용 가능한 키들:', Object.keys(item));
    if (item.image) {
      console.log('image 객체의 키들:', Object.keys(item.image));
    }
    if (item.image_data) {
      console.log('image_data 객체의 키들:', Object.keys(item.image_data));
    }
    return '/placeholder-image.svg';
  }
  
  return getImageUrl(imageUrl);
};

// 이미지 URL을 완전한 경로로 변환하는 유틸리티 함수
export const getImageUrl = (imageUrl) => {
  if (!imageUrl) {
    console.log('이미지 URL이 없습니다:', imageUrl);
    return '/placeholder-image.svg';
  }
  
  // 이미 완전한 URL인 경우 (http로 시작)
  if (imageUrl.startsWith('http')) {
    console.log('완전한 URL:', imageUrl);
    return imageUrl;
  }
  
  // 상대 경로인 경우 백엔드 서버 URL 추가
  const baseUrl = window.location.origin; // 배포 환경 자동 감지
  
  // 슬래시로 시작하지 않는 경우 추가
  const cleanPath = imageUrl.startsWith('/') ? imageUrl : `/${imageUrl}`;
  
  const fullUrl = `${baseUrl}${cleanPath}`;
  console.log('변환된 URL:', imageUrl, '->', fullUrl);
  
  return fullUrl;
};

// 프로필 아바타용 URL 처리 (기본 이미지 포함)
export const getAvatarUrl = (avatarUrl) => {
  if (!avatarUrl) {
    console.log('아바타 URL이 없어서 기본 이미지 사용');
    return '/default-avatar.svg';
  }
  
  return getImageUrl(avatarUrl);
};

// 이미지 로드 에러 처리 - 더 견고하게 만들기
export const handleImageError = (event, fallbackSrc = '/placeholder-image.svg') => {
  console.log('이미지 로드 실패:', event.target.src, '->', fallbackSrc);
  
  // 이미 fallback 이미지를 시도했다면 base64 이미지로 대체
  if (event.target.src.includes('placeholder-image.svg') || event.target.src.includes('default-avatar.svg')) {
    // 간단한 base64 placeholder 이미지
    const base64Placeholder = 'data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMjAwIiBoZWlnaHQ9IjIwMCIgdmlld0JveD0iMCAwIDIwMCAyMDAiIGZpbGw9Im5vbmUiIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyI+CjxyZWN0IHdpZHRoPSIyMDAiIGhlaWdodD0iMjAwIiBmaWxsPSIjRjNGNEY2Ii8+CjxyZWN0IHg9IjUwIiB5PSI2MCIgd2lkdGg9IjEwMCIgaGVpZ2h0PSI4MCIgcng9IjgiIGZpbGw9IiNEMUQ1REIiLz4KPGF0ZXh0IHg9IjEwMCIgeT0iMTYwIiB0ZXh0LWFuY2hvcj0ibWlkZGxlIiBmaWxsPSIjNkI3MjgwIiBmb250LWZhbWlseT0iQXJpYWwsIHNhbnMtc2VyaWYiIGZvbnQtc2l6ZT0iMTIiPuydtOuvuOyngCDsl4bsnYw8L3RleHQ+Cjwvc3ZnPgo=';
    event.target.src = base64Placeholder;
  } else {
    // 첫 번째 시도: SVG placeholder
    event.target.src = fallbackSrc;
  }
};

// 특별히 의상 컬렉션용 에러 핸들러
export const handleClothingImageError = (event) => {
  console.log('의상 이미지 로드 실패:', event.target.src);
  
  // 의상 컬렉션 전용 base64 placeholder
  const clothingPlaceholder = 'data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMjAwIiBoZWlnaHQ9IjIwMCIgdmlld0JveD0iMCAwIDIwMCAyMDAiIGZpbGw9Im5vbmUiIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyI+CjxyZWN0IHdpZHRoPSIyMDAiIGhlaWdodD0iMjAwIiBmaWxsPSIjRjNGNEY2Ii8+CjxwYXRoIGQ9Ik02MCA2MEgxNDBWODBINjBWNjBaIiBmaWxsPSIjOUNBM0FGIi8+CjxwYXRoIGQ9Ik04MCA4MEgxMjBWMTQwSDgwVjgwWiIgZmlsbD0iIzlDQTNBRiIvPgo8dGV4dCB4PSIxMDAiIHk9IjE3MCIgdGV4dC1hbmNob3I9Im1pZGRsZSIgZmlsbD0iIzZCNzI4MCIgZm9udC1mYW1pbHk9IkFyaWFsLCBzYW5zLXNlcmlmIiBmb250LXNpemU9IjEyIj7snZXsg4HsnYQg7Iuc7KCAPC90ZXh0Pgo8L3N2Zz4K';
  event.target.src = clothingPlaceholder;
}; 