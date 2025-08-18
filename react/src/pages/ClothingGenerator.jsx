import React, { useState, useEffect } from 'react';
import axios from '../components/axiosInstance';

function ClothingGenerator() {
  // 웹에 공개된 파라미터들만 관리 (5-6개) - 디자이너 친화적 범위
  const [params, setParams] = useState({
    seed1: 1,      // 공개
    seed2: 2,      // 공개
    content: 0.5,  // 공개 (Structure)
    style: 0.5,    // 공개 (Style)
    c0: 5,         // 공개 (Sleeve & Size) - 0~10 범위로 변경
    c1: 5,         // 공개 (Dress - Jacket) - 0~10 범위로 변경
    c6: 5          // 공개 (Less Cleavage) - 0~10 범위로 변경
  });

  const [images, setImages] = useState({ input1: null, input2: null, output: null });
  const [loading, setLoading] = useState(false);
  const [collections, setCollections] = useState([]);
  const [selectedCollection, setSelectedCollection] = useState('');
  const [newCollectionName, setNewCollectionName] = useState('');
  const [showCreateCollection, setShowCreateCollection] = useState(false);
  const [savedImageId, setSavedImageId] = useState(null);
  const [saveLoading, setSaveLoading] = useState(false);
  const [warnings, setWarnings] = useState([]);

  // 디자이너 친화적 파라미터 설정
  const DESIGNER_PARAMS = {
    c0: {
      label: "소매 길이 & 핏",
      description: "짧은 소매/타이트 ← → 긴 소매/루즈",
      min: 0, max: 10, step: 0.5
    },
    c1: {
      label: "의상 스타일",
      description: "재킷/아우터 ← → 드레스/원피스",
      min: 0, max: 10, step: 0.5
    },
    c6: {
      label: "네크라인",
      description: "보수적/높은 목 ← → 개방적/낮은 목",
      min: 0, max: 10, step: 0.5
    }
  };

  // 파라미터를 AI 모델용 범위로 변환하는 함수
  const convertToModelRange = (value, paramKey) => {
    const modelRanges = {
      c0: { min: -5, max: 5 },    // 안전한 범위로 제한
      c1: { min: -5, max: 5 },    
      c6: { min: -3, max: 3 }     // 더 보수적인 범위
    };
    
    if (modelRanges[paramKey]) {
      const range = modelRanges[paramKey];
      // 0~10을 모델 범위로 선형 매핑
      return ((value / 10) * (range.max - range.min)) + range.min;
    }
    return value;
  };

  // 컬렉션 목록 로드
  useEffect(() => {
    loadCollections();
  }, []);

  const loadCollections = async () => {
    try {
      const res = await axios.get('/generator/collections/');
      setCollections(res.data);
    } catch (err) {
      console.error('컬렉션 로드 실패:', err);
    }
  };

  const handleChange = (key, value) => {
    setParams(prev => ({ ...prev, [key]: parseFloat(value) }));
  };

    const slider = (paramKey) => {
    const config = DESIGNER_PARAMS[paramKey];
    if (!config) {
      // content, style 등 기존 파라미터들
      const labels = {
        content: "구조 블렌딩",
        style: "스타일 블렌딩"
      };
      return (
        <div key={paramKey} style={{ marginBottom: '15px' }}>
          <label style={{ display: 'block', marginBottom: 4, fontWeight: 'bold' }}>
            {labels[paramKey] || paramKey}
          </label>
          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 4 }}>
            <span style={{width: 30, textAlign: 'left'}}>0</span>
            <input
              type="range"
              min={0}
              max={1}
              step={0.01}
              value={params[paramKey]}
              onChange={(e) => handleChange(paramKey, e.target.value)}
              style={{ flex: 1, marginRight: '10px' }}
            />
            <span style={{width: 30}}>1</span>
            <input
              type="number"
              min={0}
              max={1}
              step={0.01}
              value={params[paramKey]}
              onChange={(e) => handleChange(paramKey, e.target.value)}
              style={{ width: '50px', marginLeft: '10px' }}
            />
          </div>
        </div>
      );
    }
    
    return (
      <div key={paramKey} style={{ marginBottom: '20px', padding: '15px', backgroundColor: '#f8f9fa', borderRadius: '8px' }}>
        <label style={{ display: 'block', marginBottom: 8, fontWeight: 'bold', fontSize: '16px' }}>
          {config.label}
        </label>
        <p style={{ margin: '0 0 12px 0', color: '#666', fontSize: '14px', fontStyle: 'italic' }}>
          {config.description}
        </p>
        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 4 }}>
          <span style={{width: 30, textAlign: 'left', fontSize: '12px'}}>{config.min}</span>
          <input
            type="range"
            min={config.min}
            max={config.max}
            step={config.step}
            value={params[paramKey]}
            onChange={(e) => handleChange(paramKey, e.target.value)}
            style={{ flex: 1, marginRight: '10px' }}
          />
          <span style={{width: 30, fontSize: '12px'}}>{config.max}</span>
          <input
            type="number"
            min={config.min}
            max={config.max}
            step={config.step}
            value={params[paramKey]}
            onChange={(e) => handleChange(paramKey, e.target.value)}
            style={{ width: '60px', marginLeft: '10px', padding: '4px', borderRadius: '4px', border: '1px solid #ccc' }}
          />
        </div>
      </div>
    );
  };

    const handleGenerate = async () => {
    setLoading(true);
    setSavedImageId(null);
    setWarnings([]); // 경고 메시지 초기화
    
    // 파라미터를 모델용 범위로 변환
    const modelParams = {
      seed1: params.seed1,
      seed2: params.seed2,
      content: params.content,
      style: params.style,
      c0: convertToModelRange(params.c0, 'c0'),
      c1: convertToModelRange(params.c1, 'c1'),
      c6: convertToModelRange(params.c6, 'c6')
    };
    
    try {
      const res = await axios.post('/generator/generate/', modelParams);
      const { input_image, output_image, warnings: serverWarnings } = res.data;

      setImages({
        input1: `data:image/png;base64,${input_image}`,
        output: `data:image/png;base64,${output_image}`
      });
      
      // 서버에서 온 경고 메시지가 있으면 표시
      if (serverWarnings && serverWarnings.length > 0) {
        setWarnings(serverWarnings);
      }
    } catch (err) {
      if (err.response && err.response.data) {
        const errorData = err.response.data;
        alert(`이미지 생성 실패: ${errorData.error || err.message}\n${errorData.message || ''}`);
      } else {
        alert('이미지 생성 실패: ' + err.message);
      }
    }
    setLoading(false);
  };

// 컬렉션에 저장
const handleSaveToCollection = async () => {
  if (!selectedCollection && !newCollectionName) {
    alert('컬렉션을 선택하거나 새 컬렉션 이름을 입력하세요.');
    return;
  }

  setSaveLoading(true);
  try {
    let collectionId = selectedCollection;
    
    // 새 컬렉션 생성
    if (!selectedCollection && newCollectionName) {
      const newCollectionRes = await axios.post('/generator/collections/', {
        name: newCollectionName,
        description: '',
        is_public: true
      });
      collectionId = newCollectionRes.data.id;
      setNewCollectionName('');
      setShowCreateCollection(false);
      await loadCollections(); // 컬렉션 목록 새로고침
    }

    // 이미지 생성과 컬렉션 저장을 함께 실행
    const generateParams = {
      ...params,
      save_to_collection: true,
      collection_id: collectionId
    };

    const res = await axios.post('/generator/generate/', generateParams);
    const { input_image, output_image, saved_image_id } = res.data;

    setImages({
      input1: `data:image/png;base64,${input_image}`,
      output: `data:image/png;base64,${output_image}`
    });
    setSavedImageId(saved_image_id);
    alert('이미지가 컬렉션에 저장되었습니다!');
  } catch (err) {
    alert('저장 실패: ' + err.message);
  }
  setSaveLoading(false);
};

// 새 컬렉션 생성
const handleCreateCollection = async () => {
  if (!newCollectionName.trim()) {
    alert('컬렉션 이름을 입력하세요.');
    return;
  }

  try {
    await axios.post('/generator/collections/', {
      name: newCollectionName,
      description: '',
      is_public: true
    });
    setNewCollectionName('');
    setShowCreateCollection(false);
    await loadCollections();
    alert('컬렉션이 생성되었습니다!');
  } catch (err) {
    alert('컬렉션 생성 실패: ' + err.message);
  }
};

const handleReset = () => {
    // 웹에 공개된 파라미터들만 초기화 (5-6개) - 디자이너 친화적 기본값
    setParams({
      seed1: 1,      // 공개
      seed2: 2,      // 공개
      content: 0.5,  // 공개 (Structure)
      style: 0.5,    // 공개 (Style)
      c0: 5,         // 공개 (중간값으로 설정)
      c1: 5,         // 공개 (중간값으로 설정)
      c6: 5          // 공개 (중간값으로 설정)
    });
    setImages({ input1: null, output: null });
    setSavedImageId(null);
    setSelectedCollection('');
    setNewCollectionName('');
    setShowCreateCollection(false);
    setWarnings([]);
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
        gap : '60px',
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
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <h3>디자인 조절 패널</h3>
          </div>
          
          {/* 시드값 섹션 */}
          <div style={{ padding: '15px', backgroundColor: '#e8f4fd', borderRadius: '8px' }}>
            <h4 style={{ margin: '0 0 15px 0', color: '#1976d2' }}>기본 스타일 선택</h4>
            <div style={{ display: 'flex', gap: '15px' }}>
              <div style={{ flex: 1 }}>
                <label style={{ display: 'block', marginBottom: '5px', fontWeight: 'bold' }}>스타일 A:</label> 
                <input 
                  type="number" 
                  value={params.seed1} 
                  onChange={e => setParams({ ...params, seed1: parseInt(e.target.value) })}
                  style={{ width: '100%', padding: '8px', borderRadius: '4px', border: '1px solid #ccc' }}
                />
              </div>
              <div style={{ flex: 1 }}>
                <label style={{ display: 'block', marginBottom: '5px', fontWeight: 'bold' }}>스타일 B:</label>
                <input 
                  type="number" 
                  value={params.seed2} 
                  onChange={e => setParams({ ...params, seed2: parseInt(e.target.value) })}
                  style={{ width: '100%', padding: '8px', borderRadius: '4px', border: '1px solid #ccc' }}
                />
              </div>
            </div>
          </div>

          {/* 블렌딩 섹션 */}
          <div style={{ padding: '15px', backgroundColor: '#f3e5f5', borderRadius: '8px' }}>
            <h4 style={{ margin: '0 0 15px 0', color: '#7b1fa2' }}>스타일 블렌딩</h4>
            {slider("content")}
            {slider("style")}
          </div>

          {/* 세부 조정 섹션 */}
          <div style={{ padding: '15px', backgroundColor: '#e8f5e8', borderRadius: '8px' }}>
            <h4 style={{ margin: '0 0 15px 0', color: '#388e3c' }}>세부 디자인 조정</h4>
            {slider("c0")}
            {slider("c1")}
            {slider("c6")}
          </div>

          {/* 경고 메시지 표시 */}
          {warnings.length > 0 && (
            <div style={{ padding: '15px', backgroundColor: '#fff3cd', border: '1px solid #ffeaa7', borderRadius: '8px' }}>
              <h4 style={{ margin: '0 0 10px 0', color: '#856404' }}>⚠️ 알림</h4>
              {warnings.map((warning, index) => (
                <p key={index} style={{ margin: '5px 0', color: '#856404', fontSize: '14px' }}>
                  • {warning}
                </p>
              ))}
            </div>
          )}

          {/* 컬렉션 저장 섹션 */}
          <div style={{ marginTop: 20, padding: '15px', background: '#f5f5f5', borderRadius: '8px' }}>
            <h4 style={{ margin: '0 0 10px 0' }}>컬렉션에 저장</h4>
            
            <div style={{ marginBottom: 10 }}>
              <label style={{ display: 'block', marginBottom: 5 }}>컬렉션 선택:</label>
              <select 
                value={selectedCollection} 
                onChange={(e) => setSelectedCollection(e.target.value)}
                style={{ width: '100%', padding: '8px', borderRadius: '4px', border: '1px solid #ddd' }}
              >
                <option value="">컬렉션을 선택하세요</option>
                {collections.map(collection => (
                  <option key={collection.id} value={collection.id}>
                    {collection.name} ({collection.image_count}개)
                  </option>
                ))}
              </select>
            </div>

            <div style={{ marginBottom: 10 }}>
              <button 
                onClick={() => setShowCreateCollection(!showCreateCollection)}
                style={{ padding: '5px 10px', backgroundColor: '#6c757d', color: 'white', border: 'none', borderRadius: '4px', fontSize: '12px' }}
              >
                {showCreateCollection ? '취소' : '새 컬렉션 만들기'}
              </button>
            </div>

            {showCreateCollection && (
              <div style={{ marginBottom: 10 }}>
                <input
                  type="text"
                  placeholder="새 컬렉션 이름"
                  value={newCollectionName}
                  onChange={(e) => setNewCollectionName(e.target.value)}
                  style={{ width: '100%', padding: '8px', borderRadius: '4px', border: '1px solid #ddd', marginBottom: '5px' }}
                />
                <button 
                  onClick={handleCreateCollection}
                  style={{ width: '100%', padding: '8px', backgroundColor: '#28a745', color: 'white', border: 'none', borderRadius: '4px' }}
                >
                  컬렉션 생성
                </button>
              </div>
            )}

            <button 
              onClick={handleSaveToCollection} 
              disabled={saveLoading || (!selectedCollection && !newCollectionName)}
              style={{ 
                width: '100%', 
                padding: '10px', 
                backgroundColor: '#28a745', 
                color: 'white', 
                border: 'none', 
                borderRadius: '4px',
                opacity: (!selectedCollection && !newCollectionName) ? 0.5 : 1
              }}
            >
              {saveLoading ? '저장 중...' : '생성 & 저장'}
            </button>

            {savedImageId && (
              <div style={{ marginTop: 8, padding: '8px', backgroundColor: '#d4edda', color: '#155724', borderRadius: '4px', fontSize: '12px' }}>
                ✅ 이미지가 성공적으로 저장되었습니다! (ID: {savedImageId})
              </div>
            )}
          </div>

          {/* 버튼 */}
          <div style={{ marginTop: 20, display: 'flex', gap: 10, justifyContent: 'center' }}>
            <button onClick={handleGenerate} disabled={loading} style={{ flex: 1, padding: '10px 20px', backgroundColor: '#0058A7', color: 'white', border: '2px solid #666', borderRadius: '4px' }}>
              {loading ? '생성 중...' : '이미지 생성'}
            </button>
            <button onClick={handleReset} style={{ flex: 1, padding: '10px 20px', backgroundColor: '#FFFFFF', color: 'black', border: '2px solid #666', borderRadius: '4px' }}>
              초기화
            </button>
            <button onClick={handleDownload} disabled={!images.output} style={{ flex: 1, padding: '10px 20px', backgroundColor: '#E83534', color: 'white', border: '2px solid #666', borderRadius: '4px' }}>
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
              <h4 style={{ color: '#1976d2' }}>🎨 고품질 결과</h4>
              <p>Input (Seed1 + Seed2)</p>
              <img src={images.input1} alt="Input" style={{ width: '100%', maxWidth: 512, marginBottom: '15px' }} />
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
