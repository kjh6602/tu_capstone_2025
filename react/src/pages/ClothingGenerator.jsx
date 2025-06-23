import React, { useState, useEffect } from 'react';
import axios from '../components/axiosInstance';

function ClothingGenerator() {
  // 웹에 공개된 파라미터들만 관리 (5-6개)
  const [params, setParams] = useState({
    seed1: 1,      // 공개
    seed2: 2,      // 공개
    content: 0.5,  // 공개 (Structure)
    style: 0.5,    // 공개 (Style)
    c0: 0,         // 공개 (Sleeve & Size)
    c1: 0,         // 공개 (Dress - Jacket)
    c6: 0          // 공개 (Less Cleavage)
  });

  const [images, setImages] = useState({ input1: null, input2: null, output: null });
  const [loading, setLoading] = useState(false);
  const [collections, setCollections] = useState([]);
  const [selectedCollection, setSelectedCollection] = useState('');
  const [newCollectionName, setNewCollectionName] = useState('');
  const [showCreateCollection, setShowCreateCollection] = useState(false);
  const [savedImageId, setSavedImageId] = useState(null);
  const [saveLoading, setSaveLoading] = useState(false);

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
  setSavedImageId(null);
  try {
    const res = await axios.post('/generator/generate/', params);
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
  // 웹에 공개된 파라미터들만 초기화 (5-6개)
  setParams({
    seed1: 1,      // 공개
    seed2: 2,      // 공개
    content: 0.5,  // 공개 (Structure)
    style: 0.5,    // 공개 (Style)
    c0: 0,         // 공개 (Sleeve & Size)
    c1: 0,         // 공개 (Dress - Jacket)
    c6: 0          // 공개 (Less Cleavage)
  });
  setImages({ input1: null, output: null });
  setSavedImageId(null);
  setSelectedCollection('');
  setNewCollectionName('');
  setShowCreateCollection(false);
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
