import React from 'react';

const SeedInputs = ({ seed1, seed2, onSeedChange }) => {
  return (
    <div style={{ padding: '15px', backgroundColor: '#e8f4fd', borderRadius: '8px' }}>
      <h4 style={{ margin: '0 0 15px 0', color: '#1976d2' }}>기본 스타일 선택</h4>
      <div style={{ display: 'flex', gap: '15px' }}>
        <div style={{ flex: 1 }}>
          <label style={{ display: 'block', marginBottom: '5px', fontWeight: 'bold' }}>
            스타일 A:
          </label> 
          <input 
            type="number" 
            value={seed1} 
            onChange={e => onSeedChange('seed1', parseInt(e.target.value))}
            style={{ 
              width: '100%', 
              padding: '8px', 
              borderRadius: '4px', 
              border: '1px solid #ccc' 
            }}
          />
        </div>
        <div style={{ flex: 1 }}>
          <label style={{ display: 'block', marginBottom: '5px', fontWeight: 'bold' }}>
            스타일 B:
          </label>
          <input 
            type="number" 
            value={seed2} 
            onChange={e => onSeedChange('seed2', parseInt(e.target.value))}
            style={{ 
              width: '100%', 
              padding: '8px', 
              borderRadius: '4px', 
              border: '1px solid #ccc' 
            }}
          />
        </div>
      </div>
    </div>
  );
};

export default SeedInputs; 