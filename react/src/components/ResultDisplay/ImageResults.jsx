import React from 'react';

const ImageResults = ({ images }) => {
  if (!images.input1) {
    return null;
  }

  return (
    <div>
      <h4 style={{ color: '#1976d2' }}>🎨 고품질 결과</h4>
      
      <div style={{ marginBottom: '20px' }}>
        <p>Input (Seed1 + Seed2)</p>
        <img 
          src={images.input1} 
          alt="Input" 
          style={{ 
            width: '100%', 
            maxWidth: 512, 
            marginBottom: '15px',
            border: '1px solid #ddd',
            borderRadius: '4px'
          }} 
        />
      </div>

      {images.output && (
        <div>
          <p>Generated Output</p>
          <img 
            src={images.output} 
            alt="Output" 
            style={{ 
              width: '100%', 
              maxWidth: 512,
              border: '1px solid #ddd',
              borderRadius: '4px'
            }} 
          />
        </div>
      )}
    </div>
  );
};

export default ImageResults; 