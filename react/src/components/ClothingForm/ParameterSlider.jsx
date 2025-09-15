import React from 'react';
import { DESIGNER_PARAMS, SLIDER_LABELS } from '../../constants/designerParams';

const ParameterSlider = ({ paramKey, value, onChange }) => {
  const config = DESIGNER_PARAMS[paramKey];
  
  if (!config) {
    // content, style 등 기본 파라미터들
    const label = SLIDER_LABELS[paramKey] || paramKey;
    
    return (
      <div style={{ 
        marginBottom: '10px',
        padding: '10px',
        backgroundColor: '#f9f9f9',
        border: '1px solid #e0e0e0',
        borderRadius: '6px'
      }}>
        <label style={{ 
          display: 'block', 
          marginBottom: 8, 
          fontWeight: 'bold',
          color: '#333',
          fontSize: '14px'
        }}>
          {label}
        </label>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: 4 }}>
          <span style={{width: 25, textAlign: 'left', fontSize: '12px', flexShrink: 0, fontWeight: 'bold', color: '#333'}}>0</span>
          <input
            type="range"
            min={0}
            max={1}
            step={0.01}
            value={value}
            onChange={(e) => onChange(paramKey, parseFloat(e.target.value))}
            style={{ 
              width: 'calc(100% - 120px)', 
              minWidth: '120px',
              flexShrink: 1,
              height: '6px',
              borderRadius: '3px',
              background: 'linear-gradient(to right, #ff543e 0%, #ff7733 100%)',
              outline: 'none',
              WebkitAppearance: 'none',
              appearance: 'none'
            }}
          />
          <span style={{width: 25, textAlign: 'center', fontSize: '12px', flexShrink: 0, fontWeight: 'bold', color: '#333'}}>1</span>
          <input
            type="number"
            min={0}
            max={1}
            step={0.01}
            value={value}
            onChange={(e) => onChange(paramKey, parseFloat(e.target.value))}
            style={{ 
              width: '50px', 
              padding: '2px 4px',
              borderRadius: '4px', 
              border: '1px solid #ff543e',
              flexShrink: 0,
              backgroundColor: '#fff',
              color: '#333',
              textAlign: 'center'
            }}
          />
        </div>
        <div style={{ 
          textAlign: 'center', 
          fontSize: '12px', 
          color: '#333', 
          marginTop: '4px',
          fontWeight: 'bold'
        }}>
          현재 값: {value}
        </div>
      </div>
    );
  }
  
  return (
    <div style={{ 
      marginBottom: '12px', 
      padding: '12px', 
      backgroundColor: '#fff', 
      borderRadius: '8px',
      border: '1px solid #e0e0e0',
      boxShadow: '0 1px 3px rgba(0,0,0,0.1)'
    }}>
      <label style={{ 
        display: 'block', 
        marginBottom: 8, 
        fontWeight: 'bold', 
        fontSize: '16px',
        color: '#333'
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
      <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: 4 }}>
        <span style={{width: 35, textAlign: 'left', fontSize: '11px', flexShrink: 0, fontWeight: 'bold', color: '#333'}}>{config.min}</span>
        <input
          type="range"
          min={config.min}
          max={config.max}
          step={config.step}
          value={value}
          onChange={(e) => onChange(paramKey, parseFloat(e.target.value))}
          style={{ 
            width: 'calc(100% - 130px)', 
            minWidth: '120px',
            flexShrink: 1,
            height: '6px',
            borderRadius: '3px',
            background: 'linear-gradient(to right, #ff543e 0%, #ff7733 100%)',
            outline: 'none',
            WebkitAppearance: 'none',
            appearance: 'none'
          }}
        />
        <span style={{width: 35, textAlign: 'center', fontSize: '11px', flexShrink: 0, fontWeight: 'bold', color: '#333'}}>{config.max}</span>
        <input
          type="number"
          min={config.min}
          max={config.max}
          step={config.step}
          value={value}
          onChange={(e) => onChange(paramKey, parseFloat(e.target.value))}
          style={{ 
            width: '55px', 
            padding: '3px', 
            borderRadius: '4px', 
            border: '1px solid #ff543e',
            fontSize: '12px',
            flexShrink: 0,
            backgroundColor: '#fff',
            color: '#333',
            textAlign: 'center'
          }}
        />
      </div>
      <div style={{ 
        textAlign: 'center', 
        fontSize: '12px', 
        color: '#333', 
        marginTop: '4px',
        fontWeight: 'bold',
        backgroundColor: '#fff5f4',
        padding: '4px 8px',
        borderRadius: '4px',
        border: '1px solid #ffe0dc'
      }}>
        현재 값: {value}
      </div>
    </div>
  );
};

export default ParameterSlider; 