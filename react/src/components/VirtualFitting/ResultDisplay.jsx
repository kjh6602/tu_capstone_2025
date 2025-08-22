import React, { useState } from 'react';

const ResultDisplay = ({ resultImg, handleReset, styles }) => {
  const [imageError, setImageError] = useState(false);
  const [imageLoaded, setImageLoaded] = useState(false);

  const handleImageLoad = () => {
    setImageLoaded(true);
    setImageError(false);
  };

  const handleImageError = () => {
    setImageError(true);
    setImageLoaded(false);
  };

  // resultImg가 변경될 때마다 상태 초기화
  React.useEffect(() => {
    if (resultImg) {
      setImageError(false);
      setImageLoaded(false);
    }
  }, [resultImg]);

  return (
    <div style={styles.section}>
      <h3 style={styles.sectionTitle}>변환 결과</h3>
      {resultImg ? (
        <div style={styles.previewRow}>
          <div style={styles.previewImgBox}>
            <div style={{ marginBottom: 8, fontSize: '0.9rem', fontWeight: 600, color: '#333' }}>
              변환된 이미지
            </div>
            
            {/* 로딩 상태 표시 */}
            {!imageLoaded && !imageError && (
              <div style={{
                width: 180,
                height: 180,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                backgroundColor: '#f5f5f5',
                borderRadius: '8px',
                border: '1px solid #ddd'
              }}>
                <div style={{ color: '#666', fontSize: '0.9rem' }}>
                  이미지 로딩 중...
                </div>
              </div>
            )}
            
            {/* 이미지 표시 */}
            <img 
              src={resultImg} 
              alt="Result" 
              style={{
                ...styles.previewImg,
                display: imageError ? 'none' : 'block'
              }}
              onLoad={handleImageLoad}
              onError={handleImageError}
            />
            
            {/* 이미지 로딩 에러 */}
            {imageError && (
              <div style={{
                width: 180,
                height: 180,
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                justifyContent: 'center',
                backgroundColor: '#ffeaea',
                borderRadius: '8px',
                border: '1px solid #ffcdd2',
                padding: '1rem'
              }}>
                <div style={{ color: '#d32f2f', fontSize: '0.9rem', textAlign: 'center', marginBottom: '0.5rem' }}>
                  이미지 로드 실패
                </div>
                <div style={{ color: '#666', fontSize: '0.8rem', textAlign: 'center', wordBreak: 'break-all' }}>
                  URL: {resultImg}
                </div>
                <button
                  onClick={() => {
                    setImageError(false);
                    setImageLoaded(false);
                  }}
                  style={{
                    marginTop: '0.5rem',
                    padding: '0.25rem 0.5rem',
                    fontSize: '0.8rem',
                    backgroundColor: '#2196F3',
                    color: 'white',
                    border: 'none',
                    borderRadius: '4px',
                    cursor: 'pointer'
                  }}
                >
                  다시 시도
                </button>
              </div>
            )}
            
            <div style={{ marginTop: '1rem' }}>
              <button
                onClick={handleReset}
                style={{
                  ...styles.smallButton,
                  backgroundColor: '#dc3545'
                }}
              >
                초기화
              </button>
            </div>
          </div>
        </div>
      ) : (
        <p style={{ 
          color: '#666', 
          fontSize: '0.9rem', 
          textAlign: 'center',
          padding: '2rem',
          backgroundColor: '#f8f9fa',
          borderRadius: '8px',
          border: '1px solid #e9ecef'
        }}>
          팔레트를 적용한 결과가 여기에 표시됩니다.
        </p>
      )}
    </div>
  );
};

export default ResultDisplay; 