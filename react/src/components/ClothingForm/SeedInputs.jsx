import React from 'react';

const SeedInputs = ({ seed1, seed2, onSeedChange }) => {
  return (
    <div style={{ 
      padding: '15px', 
      backgroundColor: '#e8f4fd', 
      borderRadius: '8px',
      boxSizing: 'border-box',
      overflow: 'hidden'
    }}>
      <h4 style={{ margin: '0 0 15px 0', color: '#1976d2' }}>기본 스타일 선택</h4>
      <div style={{ display: 'flex', flexDirection: 'column', gap: '15px' }}>
        {/* 스타일 A */}
        <div style={{ width: '100%' }}>
          <label style={{ display: 'block', marginBottom: '8px', fontWeight: 'bold' }}>
            스타일 A: {seed1}
          </label> 
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <span style={{ fontSize: '12px', minWidth: '20px', textAlign: 'center' }}>0</span>
            <input 
              type="range"
              min="0"
              max="1000"
              step="1"
              value={seed1} 
              onChange={e => onSeedChange('seed1', parseInt(e.target.value))}
              style={{ 
                flex: 1,
                width: 'calc(100% - 80px)',
                maxWidth: '200px'
              }}
            />
            <span style={{ fontSize: '12px', minWidth: '30px', textAlign: 'center' }}>1000</span>
            <input 
              type="number" 
              value={seed1} 
              onChange={e => onSeedChange('seed1', parseInt(e.target.value))}
              style={{ 
                width: '60px', 
                padding: '4px', 
                borderRadius: '4px', 
                border: '1px solid #ccc',
                boxSizing: 'border-box',
                fontSize: '12px'
              }}
            />
          </div>
        </div>
        
        {/* 스타일 B */}
        <div style={{ width: '100%' }}>
          <label style={{ display: 'block', marginBottom: '8px', fontWeight: 'bold' }}>
            스타일 B: {seed2}
          </label>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <span style={{ fontSize: '12px', minWidth: '20px', textAlign: 'center' }}>0</span>
            <input 
              type="range"
              min="0"
              max="1000"
              step="1"
              value={seed2} 
              onChange={e => onSeedChange('seed2', parseInt(e.target.value))}
              style={{ 
                flex: 1,
                width: 'calc(100% - 80px)',
                maxWidth: '200px'
              }}
            />
            <span style={{ fontSize: '12px', minWidth: '30px', textAlign: 'center' }}>1000</span>
            <input 
              type="number" 
              value={seed2} 
              onChange={e => onSeedChange('seed2', parseInt(e.target.value))}
              style={{ 
                width: '60px', 
                padding: '4px', 
                borderRadius: '4px', 
                border: '1px solid #ccc',
                boxSizing: 'border-box',
                fontSize: '12px'
              }}
            />
          </div>
        </div>
      </div>
    </div>
  );
};

export default SeedInputs; 