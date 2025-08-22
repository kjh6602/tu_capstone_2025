import React from 'react';

const ImageUploadSection = ({
  imageFile,
  imagePreview,
  handleFileUpload,
  paletteCount,
  handlePaletteCountChange,
  handleExtractPalette,
  paletteLoading,
  styles
}) => {
  return (
    <div style={styles.section}>
      <h3 style={styles.sectionTitle}>이미지 업로드</h3>
      <input 
        type="file" 
        accept="image/*" 
        onChange={handleFileUpload}
        style={{
          width: '100%',
          padding: '0.75rem',
          marginBottom: '1rem',
          borderRadius: '8px',
          border: '1px solid #e3e8ee',
          backgroundColor: '#fff',
          cursor: 'pointer'
        }}
      />
      
      {imagePreview && (
        <div style={styles.previewRow}>
          <div style={styles.previewImgBox}>
            <div style={{ marginBottom: 8, fontSize: '0.9rem', fontWeight: 600, color: '#333' }}>
              업로드된 이미지
            </div>
            <img 
              src={imagePreview} 
              alt="Uploaded" 
              style={styles.previewImg}
            />
          </div>
        </div>
      )}

      <div style={{ marginBottom: '1rem' }}>
        <label style={{ 
          display: 'block', 
          marginBottom: '0.5rem', 
          fontWeight: 600, 
          color: '#333' 
        }}>
          추출할 색상 개수:
        </label>
        <select
          value={paletteCount}
          onChange={(e) => handlePaletteCountChange(parseInt(e.target.value))}
          style={{
            width: '100%',
            padding: '0.75rem',
            fontSize: '0.9rem',
            border: '1px solid #e3e8ee',
            borderRadius: '8px',
            backgroundColor: '#fff',
            color: '#333',
            cursor: 'pointer',
            outline: 'none',
            transition: 'border-color 0.2s ease',
            appearance: 'none',
            backgroundImage: `url("data:image/svg+xml;charset=UTF-8,%3csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='currentColor' stroke-width='2' stroke-linecap='round' stroke-linejoin='round'%3e%3cpolyline points='6,9 12,15 18,9'%3e%3c/polyline%3e%3c/svg%3e")`,
            backgroundRepeat: 'no-repeat',
            backgroundPosition: 'right 0.75rem center',
            backgroundSize: '1rem',
            paddingRight: '2.5rem'
          }}
          onFocus={(e) => {
            e.target.style.borderColor = '#2196F3';
            e.target.style.boxShadow = '0 0 0 2px rgba(33, 150, 243, 0.1)';
          }}
          onBlur={(e) => {
            e.target.style.borderColor = '#e3e8ee';
            e.target.style.boxShadow = 'none';
          }}
        >
          <option value={3}>3개 색상</option>
          <option value={4}>4개 색상</option>
          <option value={5}>5개 색상</option>
          <option value={6}>6개 색상</option>
          <option value={7}>7개 색상</option>
          <option value={8}>8개 색상</option>
        </select>
      </div>

      <button
        onClick={handleExtractPalette}
        disabled={paletteLoading || (!imageFile && !imagePreview)}
        style={{
          ...styles.smallButton,
          backgroundColor: paletteLoading ? '#ccc' : '#34a853',
          cursor: paletteLoading || (!imageFile && !imagePreview) ? 'not-allowed' : 'pointer'
        }}
      >
        {paletteLoading ? '추출 중...' : '색상 추출'}
      </button>
    </div>
  );
};

export default ImageUploadSection; 