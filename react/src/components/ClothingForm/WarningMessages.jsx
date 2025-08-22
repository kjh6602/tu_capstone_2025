import React from 'react';

const WarningMessages = ({ warnings }) => {
  if (!warnings || warnings.length === 0) {
    return null;
  }

  return (
    <div style={{ 
      padding: '15px', 
      backgroundColor: '#fff3cd', 
      border: '1px solid #ffeaa7', 
      borderRadius: '8px' 
    }}>
      <h4 style={{ margin: '0 0 10px 0', color: '#856404' }}>⚠️ 알림</h4>
      {warnings.map((warning, index) => (
        <p key={index} style={{ 
          margin: '5px 0', 
          color: '#856404', 
          fontSize: '14px' 
        }}>
          • {warning}
        </p>
      ))}
    </div>
  );
};

export default WarningMessages; 