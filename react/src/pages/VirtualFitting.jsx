import React, { useState } from 'react';
import axiosInstance from '../components/axiosInstance';

function VirtualFitting() {
  const [collections, setCollections] = useState([]);   // 팔레트 컬렉션 리스트
  const [imageCollections, setImageCollections] = useState([]); // 이미지 컬렉션 리스트
  const [selectedImageCollection, setSelectedImageCollection] = useState(null); // 선택된 이미지 컬렉션
  const [selectedImage, setSelectedImage] = useState(null); // 선택된 이미지
  const [selectedPalette, setSelectedPalette] = useState(null); // 메인에 보여줄 선택된 팔레트
  const [loading, setLoading] = useState(false);
  const [imageLoading, setImageLoading] = useState(false);
  const [error, setError] = useState(null);
  const [imageFile, setImageFile] = useState(null);
  const [palette, setPalette] = useState([]);
  const [editedPalette, setEditedPalette] = useState([]);
  const [paletteLoading, setPaletteLoading] = useState(false);
  const [transferLoading, setTransferLoading] = useState(false);
  const [resultImg, setResultImg] = useState(null);
  const [imagePreview, setImagePreview] = useState(null);
  const [paletteCount, setPaletteCount] = useState(4);
  const [activeTab, setActiveTab] = useState('palette'); // 'palette' 또는 'image'

  // 팔레트 컬렉션 불러오기 (기존 기능)
  const handleLoadCollection = () => {
    setLoading(true);
    setError(null);
    axiosInstance
      .get('/palette/api/collection/')
      .then(response => {
        setCollections(response.data);
      })
      .catch(err => {
        console.error('컬렉션 불러오기 실패', err);
        setError('불러오는 중 오류가 발생했습니다.');
      })
      .finally(() => setLoading(false));
  };

  // 이미지 컬렉션 불러오기 (새로운 기능)
  const handleLoadImageCollection = () => {
    setImageLoading(true);
    setError(null);
    axiosInstance
      .get('/colorai/api/image-collections/')
      .then(response => {
        setImageCollections(response.data);
        setSelectedImageCollection(null); // 컬렉션 선택 초기화
      })
      .catch(err => {
        console.error('이미지 컬렉션 불러오기 실패', err);
        setError('이미지 컬렉션 불러오는 중 오류가 발생했습니다.');
      })
      .finally(() => setImageLoading(false));
  };

  // 이미지 컬렉션 선택
  const handleSelectImageCollection = (collection) => {
    setSelectedImageCollection(collection);
    setSelectedImage(null); // 이미지 선택 초기화
  };

  // 이미지 선택 (메인 영역에 표시)
  const handleSelectImage = (image) => {
    setSelectedImage(image);
    setImagePreview(image.image_url);
    // 색상 추출은 별도 버튼으로 처리
  };

  // 통합된 팔레트 추출 함수
  const handleExtractPalette = async () => {
    // 선택된 이미지가 있으면 해당 이미지에서 추출, 없으면 업로드된 이미지에서 추출
    if (selectedImage) {
      // 선택된 이미지에서 색상 추출
      setPaletteLoading(true);
      axiosInstance
        .post('/colorai/api/image-palette/', {
          image_id: selectedImage.id,
          k: paletteCount
        })
        .then(response => {
          const hexColors = response.data.hex_palette;
          setSelectedPalette(hexColors);
          setEditedPalette(response.data.palette);
          setPalette(response.data.palette);
        })
        .catch(err => {
          console.error('이미지 팔레트 추출 실패', err);
          setError('이미지에서 팔레트 추출 중 오류가 발생했습니다.');
        })
        .finally(() => setPaletteLoading(false));
    } else if (imageFile) {
      // 업로드된 이미지에서 색상 추출
      setPaletteLoading(true);
      const formData = new FormData();
      formData.append('image', imageFile);
      formData.append('k', paletteCount);
      try {
        const res = await axiosInstance.post('/colorai/api/palette/', formData);
        setPalette(res.data.palette);
        setEditedPalette(res.data.palette);
        // RGB를 HEX로 변환하여 selectedPalette에도 저장
        const hexColors = res.data.palette.map(rgb => 
          '#' + ((1 << 24) + (Math.round(rgb[0]) << 16) + (Math.round(rgb[1]) << 8) + Math.round(rgb[2]))
            .toString(16)
            .slice(1)
        );
        setSelectedPalette(hexColors);
      } catch (err) {
        alert('팔레트 추출 실패');
      }
      setPaletteLoading(false);
    } else {
      alert('추출할 이미지를 업로드하거나 컬렉션에서 선택해주세요.');
    }
  };

  // 팔레트 적용(색상 변경)
  const handleApplyPalette = async () => {
    // 선택된 이미지가 있으면 그것을 사용, 없으면 업로드된 이미지 사용
    let imageToProcess = null;
    
    if (selectedImage) {
      // 선택된 이미지를 다운로드해서 FormData로 변환
      try {
        const response = await fetch(selectedImage.image_url);
        const blob = await response.blob();
        imageToProcess = new File([blob], 'selected_image.jpg', { type: 'image/jpeg' });
      } catch (err) {
        alert('선택된 이미지 처리 실패');
        return;
      }
    } else if (imageFile) {
      imageToProcess = imageFile;
    } else {
      alert('처리할 이미지를 선택하거나 업로드해주세요.');
      return;
    }

    if (editedPalette.length === 0) {
      alert('적용할 팔레트를 선택해주세요.');
      return;
    }

    setTransferLoading(true);
    const formData = new FormData();
    formData.append('image', imageToProcess);
    formData.append('original_palette', JSON.stringify(palette));
    formData.append('new_palette', JSON.stringify(editedPalette));
    // 배경색 분리를 기본적으로 적용 (고정값)
    formData.append('background_separation', 'true');
    formData.append('grabcut_iterations', '5');
    
    try {
      const res = await axiosInstance.post('/colorai/api/transfer/', formData, { responseType: 'blob' });
      setResultImg(URL.createObjectURL(res.data));
    } catch (err) {
      alert('색상 변경 실패');
    }
    setTransferLoading(false);
  };

  const handleImageChange = (event) => {
    const file = event.target.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setImagePreview(reader.result);
        setImageFile(file);
        setSelectedImage(null); // 파일 업로드 시 선택된 이미지 초기화
      };
      reader.readAsDataURL(file);
    }
  };

  const handleColorChange = (index, value) => {
    const newPalette = [...editedPalette];
    newPalette[index] = hexToRgb(value);
    setEditedPalette(newPalette);
  };

  const rgbToHex = (rgb) => {
    return '#' + ((1 << 24) + (Math.round(rgb[0]) << 16) + (Math.round(rgb[1]) << 8) + Math.round(rgb[2]))
      .toString(16)
      .slice(1);
  };

  const hexToRgb = (hex) => {
    const r = parseInt(hex.slice(1, 3), 16);
    const g = parseInt(hex.slice(3, 5), 16);
    const b = parseInt(hex.slice(5, 7), 16);
    return [r, g, b];
  };

  const NAVBAR_HEIGHT = 60;
  const styles = {
    page: {
      display: 'flex',
      height: '100vh',
      boxSizing: 'border-box',
      background: '#f7f9fb',
      fontFamily: 'Segoe UI, Apple SD Gothic Neo, sans-serif',
    },
    main: {
      flex: 1,
      padding: '1.2rem 1.5rem',
      marginTop: NAVBAR_HEIGHT,
      overflowY: 'auto',
      minWidth: 0,
      marginRight: 250,
    },
    section: {
      background: '#fafdff',
      borderRadius: 10,
      boxShadow: '0 1px 4px rgba(33,150,243,0.04)',
      padding: '1.2rem 1rem 1rem 1rem',
      marginBottom: '1.2rem',
      border: '1px solid #e3e8ee',
    },
    sectionTitle: {
      fontSize: '1.05rem',
      fontWeight: 700,
      marginBottom: 10,
      color: '#1a2a3a',
      letterSpacing: '-0.5px',
    },
    divider: {
      border: 0,
      borderTop: '1px solid #e3e8ee',
      margin: '2rem 0',
    },
    previewRow: {
      display: 'flex',
      justifyContent: 'center',
      alignItems: 'flex-start',
      gap: 16,
      marginTop: 12,
      marginBottom: 12,
    },
    previewImgBox: {
      textAlign: 'center',
      background: '#fafdff',
      borderRadius: 8,
      border: '1px solid #e3e8ee',
      padding: 8,
      minWidth: 180,
      boxShadow: '0 1px 2px rgba(33,150,243,0.04)',
    },
    previewImg: {
      width: 180,
      height: 180,
      objectFit: 'contain',
      borderRadius: 8,
      background: '#fff',
      border: '1px solid #e3e8ee',
      boxShadow: '0 1px 2px rgba(33,150,243,0.04)',
    },
    sidebar: {
      position: 'fixed',
      top: NAVBAR_HEIGHT,
      right: 0,
      bottom: 0,
      width: '250px',
      borderLeft: '1.5px solid #e3e8ee',
      padding: '2rem 1.2rem',
      boxSizing: 'border-box',
      backgroundColor: '#fafdff',
      overflowY: 'auto',
      zIndex: 1000,
      minHeight: '100vh',
      fontFamily: 'Segoe UI, Apple SD Gothic Neo, sans-serif',
    },
    tabContainer: {
      display: 'flex',
      marginBottom: '1rem',
      background: '#f0f4f8',
      borderRadius: '8px',
      padding: '4px',
      
    },
    tab: {
      flex: 1,
      padding: '0.5rem 0.75rem',
      textAlign: 'center',
      borderRadius: '6px',
      cursor: 'pointer',
      fontSize: '0.9rem',
      fontWeight: 600,
      transition: 'all 0.2s',
      color: '#5f6368',
      
    },
    activeTab: {
      background: '#2196F3',
      color: '#fff',
      boxShadow: '0 1px 3px rgba(33,150,243,0.3)',
    },
    loadButton: {
      width: '100%',
      padding: '0.85rem',
      marginBottom: '1.5rem',
      backgroundColor: '#2196F3',
      color: '#fff',
      border: 'none',
      borderRadius: '8px',
      fontWeight: 600,
      fontSize: '1rem',
      cursor: 'pointer',
      boxShadow: '0 1px 4px rgba(33,150,243,0.08)',
      transition: 'background 0.2s',
    },
    smallButton: {
      width: '100%',
      padding: '0.6rem',
      marginBottom: '0.75rem',
      backgroundColor: '#34a853',
      color: '#fff',
      border: 'none',
      borderRadius: '6px',
      fontWeight: 500,
      fontSize: '0.9rem',
      cursor: 'pointer',
      boxShadow: '0 1px 3px rgba(52,168,83,0.08)',
      transition: 'background 0.2s',
    },
    backButton: {
      width: '100%',
      padding: '0.6rem',
      marginBottom: '1rem',
      backgroundColor: '#6c757d',
      color: '#fff',
      border: 'none',
      borderRadius: '6px',
      fontWeight: 500,
      fontSize: '0.9rem',
      cursor: 'pointer',
      boxShadow: '0 1px 3px rgba(108,117,125,0.08)',
      transition: 'background 0.2s',
    },
    error: {
      color: 'red',
      fontSize: '0.95rem',
      marginBottom: '1rem',
    },
    cardList: {
      display: 'flex',
      flexDirection: 'column',
      gap: '0.7rem',
    },
    card: {
      border: '1.5px solid #e3e8ee',
      borderRadius: '10px',
      overflow: 'hidden',
      display: 'flex',
      flexDirection: 'column',
      cursor: 'pointer',
      background: '#fff',
      boxShadow: '0 1px 4px rgba(33,150,243,0.04)',
      transition: 'box-shadow 0.2s',
    },
    cardBlock: {
      height: '32px',
      width: '100%',
      borderBottom: '1px solid #f3f3f3',
      boxSizing: 'border-box',
    },
    imageCard: {
      border: '1.5px solid #e3e8ee',
      borderRadius: '10px',
      overflow: 'hidden',
      cursor: 'pointer',
      background: '#fff',
      boxShadow: '0 1px 4px rgba(33,150,243,0.04)',
      transition: 'box-shadow 0.2s',
      marginBottom: '0.7rem',
    },
    selectedImageCard: {
      border: '2px solid #2196F3',
      boxShadow: '0 2px 8px rgba(33,150,243,0.2)',
    },
    collectionCard: {
      border: '1px solid #e3e8ee',
      borderRadius: '8px',
      padding: '0.75rem',
      marginBottom: '0.5rem',
      cursor: 'pointer',
      background: '#fff',
      boxShadow: '0 1px 3px rgba(33,150,243,0.04)',
      transition: 'all 0.2s',
    },
    selectedCollectionCard: {
      border: '2px solid #2196F3',
      boxShadow: '0 2px 6px rgba(33,150,243,0.15)',
      background: '#f8fbff',
    },
    cardImage: {
      width: '100%',
      height: '120px',
      objectFit: 'cover',
    },
    cardContent: {
      padding: '0.5rem',
      fontSize: '0.8rem',
      color: '#666',
    },
    collectionTitle: {
      fontSize: '0.9rem',
      fontWeight: 600,
      color: '#333',
      marginBottom: '0.25rem',
    },
    collectionDesc: {
      fontSize: '0.75rem',
      color: '#666',
    },
    imagePreview: {
      maxWidth: '100%',
      height: 'auto',
      marginTop: '1rem',
    },
    paletteEditRow: {
      display: 'flex',
      gap: 8,
      marginBottom: 6,
    },
    paletteEditBlock: {
      textAlign: 'center',
      padding: 2,
    },
    paletteEditInput: {
      width: 28,
      height: 28,
      border: '1px solid #e3e8ee',
      borderRadius: 6,
      background: 'none',
      marginBottom: 4,
      cursor: 'pointer',
      boxShadow: '0 1px 1px rgba(33,150,243,0.03)',
    },
    paletteEditHex: {
      fontSize: 11,
      color: '#333',
      fontWeight: 500,
    },
    paletteEditButton: {
      marginTop: 8,
      padding: '0.4rem 0.8rem',
      background: '#2196F3',
      color: '#fff',
      border: 'none',
      borderRadius: 6,
      fontWeight: 600,
      fontSize: '0.95rem',
      cursor: 'pointer',
      boxShadow: '0 1px 2px rgba(33,150,243,0.06)',
      transition: 'background 0.2s',
    },
    previewContainer: {
      marginBottom: '2rem',
      textAlign: 'center',
    },
    previewCard: {
      display: 'flex',
      width: '160px',
      margin: '0 auto',
      border: '1px solid #e3e8ee',
      borderRadius: '8px',
      overflow: 'hidden',
      boxShadow: '0 1px 2px rgba(33,150,243,0.04)',
      background: '#fff',
    },
    previewBlock: {
      flex: 1,
      height: '32px',
    },
    select: {
      marginLeft: 4,
      padding: '0.2rem 0.5rem',
      borderRadius: 6,
      border: '1.5px solid #e3e8ee',
      background: '#fafdff',
      fontSize: '1rem',
      fontWeight: 500,
      outline: 'none',
      transition: 'border 0.2s',
    },
    fileInput: {
      border: '1.5px solid #e3e8ee',
      borderRadius: 8,
      padding: '0.4rem 0.7rem',
      background: '#fff',
      fontSize: '1rem',
      fontWeight: 500,
      marginRight: 10,
    },
  };

  return (
    <div style={styles.page}>
      {/* 메인 */}
      <div style={styles.main}>
        {/* AI 이미지 업로드 및 팔레트 추출 */}
        <div style={styles.section}>
          <div style={styles.sectionTitle}>AI 색상 팔레트 추출 및 변경</div>
          <input type="file" accept="image/*" onChange={handleImageChange} style={styles.fileInput} />
          <label style={{ marginLeft: 12, marginRight: 4, fontWeight: 500 }}>
            팔레트 색상 개수:
            <select value={paletteCount} onChange={e => setPaletteCount(Number(e.target.value))} style={styles.select}>
              {[2,3,4].map(n => (
                <option key={n} value={n}>{n}개</option>
              ))}
            </select>
          </label>
          <button 
            onClick={handleExtractPalette} 
            disabled={(!imageFile && !selectedImage) || paletteLoading} 
            style={{ ...styles.loadButton, width: 'auto', marginLeft: 12, marginBottom: 0 }}
          >
            {paletteLoading ? '추출 중...' : '색상 추출'}
          </button>

          {/* 현재 처리할 이미지 안내 */}
          {(selectedImage || imageFile) && (
            <div style={{ marginTop: 12, fontSize: '0.9rem', color: '#666' }}>
              {selectedImage ? `선택된 이미지: 컬렉션에서 선택` : `업로드된 이미지: ${imageFile?.name}`}
            </div>
          )}

          {/* 선택된 팔레트 미리보기(상단으로 이동) */}
          <div style={{ marginTop: 24, marginBottom: 0 }}>
            <div style={styles.sectionTitle}>선택된 팔레트</div>
            <div style={styles.previewContainer}>
              {selectedPalette ? (
                <div style={styles.previewCard}>
                  {selectedPalette.map((hex, i) => (
                    <div key={i} style={{ ...styles.previewBlock, backgroundColor: hex }} />
                  ))}
                </div>
              ) : (
                <p style={{ color: '#666' }}>사이드바에서 컬렉션을 클릭하거나 이미지에서 색상을 추출하세요.</p>
              )}
            </div>
          </div>
          {(imagePreview || resultImg) && (
            <div style={styles.previewRow}>
              {imagePreview && (
                <div style={styles.previewImgBox}>
                  <div style={{ marginBottom: 8, fontWeight: 500 }}>
                    {selectedImage ? '선택된 이미지' : '원본 이미지'}
                  </div>
                  <img src={imagePreview} alt="업로드 미리보기" style={styles.previewImg} />
                </div>
              )}
              {resultImg && (
                <div style={styles.previewImgBox}>
                  <div style={{ marginBottom: 8, fontWeight: 500 }}>결과 이미지</div>
                  <img src={resultImg} alt="결과" style={styles.previewImg} />
                </div>
              )}
            </div>
          )}
        </div>
        {/* 추출된 팔레트 색상 표시 및 수정 */}
        {editedPalette.length > 0 && (
          <div style={styles.section}>
            <div style={styles.sectionTitle}>팔레트 색상 수정</div>
            
            {/* 팔레트 색상 수정 */}
            <div style={styles.paletteEditRow}>
              {editedPalette.map((color, idx) => (
                <div key={idx} style={styles.paletteEditBlock}>
                  <input
                    type="color"
                    value={rgbToHex(color)}
                    onChange={e => handleColorChange(idx, e.target.value)}
                    style={styles.paletteEditInput}
                  />
                  <div style={styles.paletteEditHex}>{rgbToHex(color)}</div>
                </div>
              ))}
            </div>
            <button onClick={handleApplyPalette} disabled={transferLoading} style={styles.paletteEditButton}>
              {transferLoading ? '적용 중...' : '팔레트 적용'}
            </button>
          </div>
        )}
      </div>
      {/* 사이드바 */}
      <div style={styles.sidebar}>
        {/* 탭 메뉴 */}
        <div style={styles.tabContainer}>
          <div 
            style={{...styles.tab, ...(activeTab === 'palette' ? styles.activeTab : {})}}
            onClick={() => setActiveTab('palette')}
          >
            팔레트
          </div>
          <div 
            style={{...styles.tab, ...(activeTab === 'image' ? styles.activeTab : {})}}
            onClick={() => setActiveTab('image')}
          >
            이미지
          </div>
        </div>

        {/* 팔레트 컬렉션 탭 */}
        {activeTab === 'palette' && (
          <>
            <button
              onClick={handleLoadCollection}
              disabled={loading}
              style={styles.loadButton}
            >
              {loading ? '로딩 중…' : '팔레트 컬렉션 불러오기'}
            </button>
            {error && <p style={styles.error}>{error}</p>}
            {collections.length === 0 && !loading && (
              <p style={{ fontSize: '0.95rem', color: '#666', marginTop: 24 }}>저장된 팔레트 컬렉션이 없습니다.</p>
            )}
            <div style={styles.cardList}>
              {collections.map(item => (
                <div
                  key={item.collection_id}
                  style={styles.card}
                  onClick={() => {
                    setEditedPalette(item.colors.map(hexToRgb));
                    setSelectedPalette(item.colors);
                  }}
                >
                  {item.colors.map((hex, idx) => (
                    <div
                      key={idx}
                      style={{
                        backgroundColor: hex,
                        ...styles.cardBlock
                      }}
                    />
                  ))}
                </div>
              ))}
            </div>
          </>
        )}

        {/* 이미지 컬렉션 탭 */}
        {activeTab === 'image' && (
          <>
            {/* 컬렉션 선택 단계 */}
            {!selectedImageCollection ? (
              <>
                <button
                  onClick={handleLoadImageCollection}
                  disabled={imageLoading}
                  style={styles.loadButton}
                >
                  {imageLoading ? '로딩 중…' : '이미지 컬렉션 불러오기'}
                </button>
                {error && <p style={styles.error}>{error}</p>}
                {imageCollections.length === 0 && !imageLoading && (
                  <p style={{ fontSize: '0.95rem', color: '#666', marginTop: 24 }}>저장된 이미지 컬렉션이 없습니다.</p>
                )}
                <div style={styles.cardList}>
                  {imageCollections.map(collection => (
                    <div
                      key={collection.collection_id}
                      style={styles.collectionCard}
                      onClick={() => handleSelectImageCollection(collection)}
                    >
                      <div style={styles.collectionTitle}>{collection.name}</div>
                      <div style={styles.collectionDesc}>
                        {collection.description || `${collection.images.length}개의 이미지`}
                      </div>
                    </div>
                  ))}
                </div>
              </>
            ) : (
              /* 선택된 컬렉션의 이미지들 표시 */
              <>
                <button
                  onClick={() => setSelectedImageCollection(null)}
                  style={styles.backButton}
                >
                  ← 컬렉션 목록으로 돌아가기
                </button>
                <h4 style={{ margin: '0 0 1rem', fontSize: '1rem', color: '#333' }}>
                  {selectedImageCollection.name}
                </h4>
                <div style={styles.cardList}>
                  {selectedImageCollection.images.map(image => (
                    <div
                      key={image.id}
                      style={{
                        ...styles.imageCard,
                        ...(selectedImage && selectedImage.id === image.id ? styles.selectedImageCard : {})
                      }}
                      onClick={() => handleSelectImage(image)}
                    >
                      <img 
                        src={image.image_url} 
                        alt="Generated clothing"
                        style={styles.cardImage}
                      />
                      <div style={styles.cardContent}>
                        <div>Style: {image.parameters.style}</div>
                        <div>Content: {image.parameters.content}</div>
                        {selectedImage && selectedImage.id === image.id && (
                          <div style={{ color: '#2196F3', fontWeight: 600, marginTop: '0.25rem' }}>
                            ✓ 선택됨
                          </div>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </>
            )}
          </>
        )}
      </div>
    </div>
  );
}

export default VirtualFitting;
