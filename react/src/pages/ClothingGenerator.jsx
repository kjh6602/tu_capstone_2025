import React, { useState } from 'react';
import axios from '../components/axiosInstance';

function ClothingGenerator() {
  const [params, setParams] = useState({
    seed1: 1,
    seed2: 2,
    content: 0.5,
    style: 0.5,
    truncation: 0.5,
    start_layer: 0,
    end_layer: 14,
    c0: 0,
    c1: 0,
    c2: 0,
    c3: 0,
    c4: 0,
    c5: 0,
    c6: 0
  });

  const [images, setImages] = useState({ input1: null, input2: null, output: null });
  const [loading, setLoading] = useState(false);

  const handleChange = (key, value) => {
    setParams(prev => ({ ...prev, [key]: parseFloat(value) }));
  };

  const slider = (label, key, min, max, step = 0.01) => (
    <div style={{ marginBottom: 20 }}>
      <label style={{ display: 'block', marginBottom: 4 }}>{label}</label>

      <div style ={{ display: 'flex', justifyContent: 'space-between', marginBottom: 4 }}>
        <span style={{width : 30, textAlign : 'left'}}>{min}</span>
        <input
          type="range"
          min={min}
          max={max}
          step={step}
          value={params[key]}
          onChange={(e) => handleChange(key, e.target.value)}
          style={{ flex : 1, marginRight: '10px' }}
        />

        <span style={{width : 30}}>{max}</span>

        <input
          type="number"
          min={min}
          max={max}
          step={step}
          value={params[key]}
          onChange={(e) => handleChange(key, e.target.value)}
          style={{ width: '50px', marginLeft: '10px' }}
        />
      </div>
    </div>
  );

  const handleGenerate = async () => {
  setLoading(true);
  try {
    const res = await axios.post('/api/generate/', params);
    const { input_image, output_image } = res.data;

    setImages({
      input1: `data:image/png;base64,${input_image}`,
      output: `data:image/png;base64,${output_image}`
    });
  } catch (err) {
    alert('이미지 생성 실패: ' + err.message);
  }
  setLoading(false);
};

const handleReset = () => {
  setParams({
    seed1: 1,
    seed2: 2,
    content: 0.5,
    style: 0.5,
    truncation: 0.5,
    start_layer: 0,
    end_layer: 14,
    c0: 0,
    c1: 0,
    c2: 0,
    c3: 0,
    c4: 0,
    c5: 0,
    c6: 0
  });
  setImages({ input1: null, output: null });
};

const handleDownload = () => {
  if (!images.output) return;
  const link = document.createElement('a');
  link.href = images.output;
  link.download = 'generated_image.png';
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
};



  return (  
      <div style={{
        display: 'flex',
        justifyContent: 'center',
        padding: '40px',
        minHeight: '100vh',
        background: '#f9f9f9' // 보기 좋게'
      }}>
      <div style={{
        display: 'flex',
        gap : '60px',x``
        maxWidth: '1200px',
        width: '100%', // 보기 좋게
        margin: '0 auto',
        padding : '0 40px',
        boxSizing: 'border-box',
     }}>

      {/* 좌측 조절 패널 */}
      <div style={{ flexBasis: '45%', flexShrink:0}}>
        <div style={{ 
          display: 'flex',
          flexDirection: 'column',
          gap: '20px',
          padding: '20px',
          background: '#fff',
          borderRadius: '8px',
          boxShadow: '0 2px 4px rgba(0,0,0,0.1)'
        }}>
          <h3>파라미터 조절 패널</h3>
          <label>Seed 1:</label> 
          <input type="number" value={params.seed1} onChange={e => setParams({ ...params, seed1: parseInt(e.target.value) })} />
          <br />
          <label>Seed 2:</label>
          <input type="number" value={params.seed2} onChange={e => setParams({ ...params, seed2: parseInt(e.target.value) })} />
          <hr />

          {slider("Structure", "content", 0, 1)}
          {slider("Style", "style", 0, 1)}
          {slider("Sleeve & Size", "c0", -20, 20, 1)}
          {slider("Dress - Jacket", "c1", -20, 20, 1)}
          {slider("Less Cleavage", "c6", -20, 20, 1)}
          {/* 필요하면 c2~c5 슬라이더 추가 가능 */}

          {/* 버튼 */}
          <div style={{ marginTop: 20, display: 'flex', gap: 10, justifyContent: 'center' }}>
            <button onClick={handleGenerate} disabled={loading} style={{ width: '100%', padding: '10px 20px', backgroundColor: '#0058A7', color: 'white', border: '2px solid #666', borderRadius: '4px' }}>
              {loading ? '생성 중...' : '이미지 생성'}
            </button>
            <button onClick={handleReset} style={{ width: '100%', padding: '10px 20px', backgroundColor: '#FFFFFF', color: 'black', border: '2px solid #666', borderRadius: '4px' }}>
              초기화
            </button>
            <button onClick={handleDownload} disabled={!images.output} style={{ width: '100%', padding: '10px 20px', backgroundColor: '#E83534', color: 'white', border: '2px solid #666', borderRadius: '4px' }}>
              다운로드
            </button>
          </div>
        </div>
      </div>

      {/* 우측 결과 패널 */}
      <div style={{ flexBasis: '55%' }}>
        <div style={{ 
          display: 'flex',
          flexDirection: 'column',
          gap: '20px',
          padding: '20px',
          background: '#fff',
          borderRadius: '8px',
          boxShadow: '0 2px 4px rgba(0,0,0,0.1)'
        }}>
        <h3>결과 미리보기</h3>

        {images.input1 && (
          <div>
            <p>Input (Seed1 + Seed2)</p>
            <img src={images.input1} alt="Input" style={{ width: 512 }} />
        </div>
        )}

        {images.output && (
          <div style={{ marginTop: 20 }}>
            <p>Generated Output</p>
            <img src={images.output} alt="Output" style={{ width: '100%', maxWidth: 512 }} />
          </div>
        )}
      </div>  
    </div>
  </div>
        
      </div>
  );
}

export default ClothingGenerator;
