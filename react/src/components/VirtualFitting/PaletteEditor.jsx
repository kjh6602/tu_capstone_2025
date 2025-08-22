import React from 'react';

const PaletteEditor = ({
  selectedPalette,
  editedPalette,
  updatePaletteColor,
  handleTransfer,
  transferLoading,
  rgbToHex,
  styles
}) => {
  return (
    <div style={styles.section}>
      <h3 style={styles.sectionTitle}>추출된 팔레트</h3>
      {selectedPalette && selectedPalette.length > 0 ? (
        <>
          <div style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(2, 1fr)',
            gap: '0.75rem',
            marginBottom: '1rem'
          }}>
            {selectedPalette.map((hex, index) => (
              <div key={index} style={{
                display: 'flex',
                alignItems: 'center',
                gap: '0.5rem',
                padding: '0.5rem',
                background: '#fff',
                borderRadius: '8px',
                border: '1px solid #e3e8ee'
              }}>
                <div
                  style={{
                    width: '40px',
                    height: '40px',
                    backgroundColor: hex,
                    borderRadius: '6px',
                    border: '1px solid #ddd',
                    flexShrink: 0
                  }}
                />
                <div style={{ flex: 1 }}>
                  <input
                    type="color"
                    value={hex}
                    onChange={(e) => {
                      const newHex = e.target.value;
                      const r = parseInt(newHex.slice(1, 3), 16);
                      const g = parseInt(newHex.slice(3, 5), 16);
                      const b = parseInt(newHex.slice(5, 7), 16);
                      updatePaletteColor(index, { r, g, b });
                    }}
                    style={{
                      width: '100%',
                      height: '30px',
                      border: 'none',
                      borderRadius: '4px',
                      cursor: 'pointer'
                    }}
                  />
                  <div style={{
                    fontSize: '0.75rem',
                    color: '#666',
                    marginTop: '0.25rem',
                    textAlign: 'center'
                  }}>
                    {hex.toUpperCase()}
                  </div>
                </div>
              </div>
            ))}
          </div>
          
          <button
            onClick={handleTransfer}
            disabled={transferLoading}
            style={{
              ...styles.smallButton,
              backgroundColor: transferLoading ? '#ccc' : '#ff9800',
              cursor: transferLoading ? 'not-allowed' : 'pointer'
            }}
          >
            {transferLoading ? '전송 중...' : '이미지 전송'}
          </button>
        </>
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
          이미지를 업로드하고 색상을 추출해보세요.
        </p>
      )}
    </div>
  );
};

export default PaletteEditor; 