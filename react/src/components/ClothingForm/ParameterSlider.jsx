import React from 'react';
import { DESIGNER_PARAMS, SLIDER_LABELS } from '../../constants/designerParams';

const ParameterSlider = ({ paramKey, value, onChange }) => {
  const config = DESIGNER_PARAMS[paramKey];
  
  if (!config) {
    // content, style 등 기본 파라미터들
    const label = SLIDER_LABELS[paramKey] || paramKey;
    
    return (
      <div style={{ marginBottom: '15px' }}>
        <label style={{ display: 'block', marginBottom: 4, fontWeight: 'bold' }}>
          {label}
        </label>
        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 4 }}>
          <span style={{width: 30, textAlign: 'left'}}>0</span>
          <input
            type="range"
            min={0}
            max={1}
            step={0.01}
            value={value}
            onChange={(e) => onChange(paramKey, e.target.value)}
            style={{ flex: 1, marginRight: '10px' }}
          />
          <span style={{width: 30}}>1</span>
          <input
            type="number"
            min={0}
            max={1}
            step={0.01}
            value={value}
            onChange={(e) => onChange(paramKey, e.target.value)}
            style={{ width: '50px', marginLeft: '10px' }}
          />
        </div>
      </div>
    );
  }
  
  return (
    <div style={{ 
      marginBottom: '20px', 
      padding: '15px', 
      backgroundColor: '#f8f9fa', 
      borderRadius: '8px' 
    }}>
      <label style={{ 
        display: 'block', 
        marginBottom: 8, 
        fontWeight: 'bold', 
        fontSize: '16px' 
      }}>
        {config.label}
      </label>
      <p style={{ 
        margin: '0 0 12px 0', 
        color: '#666', 
        fontSize: '14px', 
        fontStyle: 'italic' 
      }}>
        {config.description}
      </p>
      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 4 }}>
        <span style={{width: 30, textAlign: 'left', fontSize: '12px'}}>{config.min}</span>
        <input
          type="range"
          min={config.min}
          max={config.max}
          step={config.step}
          value={value}
          onChange={(e) => onChange(paramKey, e.target.value)}
          style={{ flex: 1, marginRight: '10px' }}
        />
        <span style={{width: 30, fontSize: '12px'}}>{config.max}</span>
        <input
          type="number"
          min={config.min}
          max={config.max}
          step={config.step}
          value={value}
          onChange={(e) => onChange(paramKey, e.target.value)}
          style={{ 
            width: '60px', 
            marginLeft: '10px', 
            padding: '4px', 
            borderRadius: '4px', 
            border: '1px solid #ccc' 
          }}
        />
      </div>
    </div>
  );
};

export default ParameterSlider; 