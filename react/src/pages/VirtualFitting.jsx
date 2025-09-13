import React, { useState } from 'react';
import { useVirtualFitting } from '../hooks/useVirtualFitting';
import ImageUploadSection from '../components/VirtualFitting/ImageUploadSection';
import PaletteEditor from '../components/VirtualFitting/PaletteEditor';
import ResultDisplay from '../components/VirtualFitting/ResultDisplay';
import CollectionTabs from '../components/VirtualFitting/CollectionTabs';
import { virtualFittingStyles } from '../styles/VirtualFitting';

function VirtualFitting() {
  // 사이드바 토글 상태 추가
  const [sidebarVisible, setSidebarVisible] = useState(true);

  const {
    // 상태
    collections,
    imageCollections,
    selectedImageCollection,
    selectedImage,
    selectedPalette,
    loading,
    imageLoading,
    error,
    imageFile,
    palette,
    editedPalette,
    paletteLoading,
    transferLoading,
    resultImg,
    imagePreview,
    paletteCount,
    activeTab,

    // 상태 설정 함수
    setActiveTab,
    setSelectedPalette,
    setEditedPalette,

    // 액션 함수
    handleLoadCollection,
    handleLoadImageCollection,
    handleSelectImageCollection,
    handleSelectImage,
    handleExtractPalette,
    handleTransfer,
    handleFileUpload,
    updatePaletteColor,
    handlePaletteCountChange,
    handleReset,

    // 유틸리티 함수
    hexToRgb,
    rgbToHex,

    // 저장 함수
    handleSaveToCollection,
    createNewCollection,

    // 저장 관련 상태
    selectedCollectionForSave,
    setSelectedCollectionForSave,
    showCreateCollection,
    newCollectionName,
    setShowCreateCollection,
    setNewCollectionName
  } = useVirtualFitting();

  return (
    <div style={virtualFittingStyles.container}>
      {/* 사이드바 토글 버튼 */}
      <button
        style={{
          position: 'fixed',
          top: '50%',
          right: sidebarVisible ? '250px' : '0px',
          transform: 'translateY(-50%)',
          zIndex: 1001,
          transition: 'right 0.3s ease',
          backgroundColor: '#ff9966',
          color: '#fff',
          border: 'none',
          borderRadius: sidebarVisible ? '8px 0 0 8px' : '8px 0 0 8px',
          padding: '12px 8px',
          cursor: 'pointer',
          fontSize: '14px',
          fontWeight: 'bold',
          boxShadow: '-2px 0 8px rgba(255,153,102,0.3)',
          minWidth: '40px',
          height: '80px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          writingMode: 'vertical-rl',
          textOrientation: 'mixed'
        }}
        onClick={() => setSidebarVisible(!sidebarVisible)}
      >
        {sidebarVisible ? '❮' : '❯'}
      </button>

      <div style={{
        ...virtualFittingStyles.main,
        marginRight: sidebarVisible ? 250 : 50,
        marginLeft: '2rem',
        transition: 'margin-right 0.3s ease'
      }}>
        {/* 이미지 비교 섹션 */}
        <div style={virtualFittingStyles.comparisonContainer}>
          {/* 원본 이미지 */}
          <div style={virtualFittingStyles.comparisonSection}>
            <div style={{
              ...virtualFittingStyles.comparisonHeader,
              ...virtualFittingStyles.beforeLabel
            }}>
              <h3 style={virtualFittingStyles.comparisonTitle}>원본 이미지</h3>
            </div>
            
            <div style={virtualFittingStyles.comparisonImageContainer}>
              {imagePreview ? (
                <>
                  <img 
                    src={imagePreview} 
                    alt="Original" 
                    style={virtualFittingStyles.comparisonImage}
                  />
                </>
              ) : (
                <div style={virtualFittingStyles.placeholderBox}>
                  <div style={virtualFittingStyles.placeholderText}>
                    이미지를 업로드하면<br/>
                    여기에 표시됩니다
                  </div>
                </div>
              )}
            </div>
            
            {/* 이미지 업로드 버튼 */}
            <div style={{ marginTop: '1rem' }}>
              <input
                type="file"
                accept="image/*"
                onChange={handleFileUpload}
                style={{ display: 'none' }}
                id="imageUpload"
              />
              <label
                htmlFor="imageUpload"
                style={{
                  width: '100%',
                  padding: '0.85rem 1rem',
                  backgroundColor: '#ff9966',
                  color: '#fff',
                  border: 'none',
                  borderRadius: '8px',
                  fontWeight: 600,
                  fontSize: '1rem',
                  cursor: 'pointer',
                  boxShadow: '0 2px 8px rgba(255,153,102,0.3)',
                  transition: 'background-color 0.2s',
                  display: 'block',
                  textAlign: 'center',
                  textDecoration: 'none',
                  boxSizing: 'border-box'
                }}
              >
                이미지 업로드
              </label>
            </div>
          </div>

          {/* 결과 이미지 */}
          <div style={virtualFittingStyles.comparisonSection}>
            <div style={{
              ...virtualFittingStyles.comparisonHeader,
              ...virtualFittingStyles.afterLabel
            }}>
              <h3 style={virtualFittingStyles.comparisonTitle}>변환 결과</h3>
            </div>
            
            <div style={virtualFittingStyles.comparisonImageContainer}>
              {resultImg ? (
                <img 
                  src={resultImg} 
                  alt="Result" 
                  style={virtualFittingStyles.comparisonImage}
                />
              ) : (
                <div style={virtualFittingStyles.placeholderBox}>
                  <div style={virtualFittingStyles.placeholderText}>
                    색상 변환 결과가<br/>
                    여기에 표시됩니다
                  </div>
                </div>
              )}
            </div>
            
          </div>
        </div>

        {/* 결과 컨트롤 섹션 - 변환 결과 아래 */}
        {resultImg && (() => {
          console.log('결과 관리 섹션 렌더링:', { 
            resultImg: !!resultImg, 
            imageCollections: imageCollections.length,
            selectedCollectionForSave: selectedCollectionForSave?.name 
          });
          return true;
        })() && (
          <div style={{
            ...virtualFittingStyles.controlsSection,
            marginTop: '1rem',
            backgroundColor: '#f8f9fa',
            borderRadius: '8px',
            padding: '1rem'
          }}>
            <h4 style={{
              margin: '0 0 1rem 0',
              fontSize: '1rem',
              color: '#333',
              textAlign: 'center'
            }}>
              결과 관리
            </h4>
            
            <div style={{
              display: 'grid',
              gridTemplateColumns: '1fr auto',
              gap: '1rem',
              alignItems: 'end'
            }}>
              {/* 컬렉션 선택 */}
              <div style={{ width: '100%' }}>
                <label style={{
                  display: 'block',
                  marginBottom: '0.5rem',
                  fontSize: '0.9rem',
                  fontWeight: 500,
                  color: '#555'
                }}>
                  저장할 컬렉션
                </label>
                
                {/* 새 컬렉션 생성 모드 */}
                {showCreateCollection ? (
                  <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'end' }}>
                    <input
                      type="text"
                      value={newCollectionName}
                      onChange={(e) => setNewCollectionName(e.target.value)}
                      placeholder="새 컬렉션 이름"
                      style={{
                        flex: 1,
                        padding: '0.5rem',
                        border: '1px solid #ddd',
                        borderRadius: '4px',
                        fontSize: '0.9rem',
                        minWidth: '150px'
                      }}
                      onKeyPress={(e) => {
                        if (e.key === 'Enter') {
                          createNewCollection();
                        }
                      }}
                    />
                    <button
                      onClick={createNewCollection}
                      disabled={!newCollectionName.trim()}
                      style={{
                        padding: '0.5rem 1rem',
                        backgroundColor: newCollectionName.trim() ? '#28a745' : '#6c757d',
                        color: '#fff',
                        border: 'none',
                        borderRadius: '4px',
                        fontSize: '0.85rem',
                        cursor: newCollectionName.trim() ? 'pointer' : 'not-allowed',
                        whiteSpace: 'nowrap'
                      }}
                    >
                      생성
                    </button>
                    <button
                      onClick={() => {
                        setShowCreateCollection(false);
                        setNewCollectionName('');
                      }}
                      style={{
                        padding: '0.5rem 1rem',
                        backgroundColor: '#6c757d',
                        color: '#fff',
                        border: 'none',
                        borderRadius: '4px',
                        fontSize: '0.85rem',
                        cursor: 'pointer',
                        whiteSpace: 'nowrap'
                      }}
                    >
                      취소
                    </button>
                  </div>
                ) : (
                  <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'end' }}>
                    <select
                      value={selectedCollectionForSave?.id || ''}
                      onChange={(e) => {
                        const collectionId = parseInt(e.target.value);
                        const collection = imageCollections.find(col => col.id === collectionId);
                        console.log('컬렉션 선택 변경:', { collectionId, collection, allCollections: imageCollections });
                        setSelectedCollectionForSave(collection);
                      }}
                      style={{
                        flex: 1,
                        padding: '0.5rem',
                        border: '1px solid #ddd',
                        borderRadius: '4px',
                        fontSize: '0.9rem',
                        backgroundColor: '#fff',
                        minWidth: '150px'
                      }}
                    >
                      <option value="">컬렉션을 선택하세요</option>
                      {imageCollections.map(collection => {
                        // 다양한 방법으로 이미지 개수 계산
                        const count = collection.image_count || 
                                     collection.items?.length || 
                                     (collection.items && Array.isArray(collection.items) ? collection.items.length : 0);
                        
                        return (
                          <option key={collection.id} value={collection.id}>
                            {collection.name} ({count}개)
                          </option>
                        );
                      })}
                    </select>
                    <button
                      onClick={() => setShowCreateCollection(true)}
                      style={{
                        padding: '0.5rem 1rem',
                        backgroundColor: '#17a2b8',
                        color: '#fff',
                        border: 'none',
                        borderRadius: '4px',
                        fontSize: '0.85rem',
                        cursor: 'pointer',
                        whiteSpace: 'nowrap'
                      }}
                    >
                      새 컬렉션
                    </button>
                  </div>
                )}
              </div>
              
              {/* 버튼 그룹 */}
              <div style={{
                display: 'flex',
                gap: '0.5rem',
                alignItems: 'end',
                flexShrink: 0
              }}>
                <button
                  onClick={handleReset}
                  style={{
                    padding: '0.5rem 1rem',
                    backgroundColor: '#dc3545',
                    color: '#fff',
                    border: 'none',
                    borderRadius: '4px',
                    fontWeight: 600,
                    fontSize: '0.85rem',
                    cursor: 'pointer',
                    boxShadow: '0 2px 4px rgba(220,53,69,0.3)',
                    transition: 'all 0.2s',
                    minWidth: '70px'
                  }}
                >
                  초기화
                </button>
                
                <button
                  onClick={() => {
                    console.log('저장 버튼 클릭:', { 
                      selectedCollectionForSave, 
                      resultImg: !!resultImg, 
                      selectedImage: !!selectedImage 
                    });
                    handleSaveToCollection();
                  }}
                  disabled={!selectedCollectionForSave || !resultImg}
                  style={{
                    padding: '0.5rem 1rem',
                    backgroundColor: (selectedCollectionForSave && resultImg) ? '#28a745' : '#6c757d',
                    color: '#fff',
                    border: 'none',
                    borderRadius: '4px',
                    fontWeight: 600,
                    fontSize: '0.85rem',
                    cursor: (selectedCollectionForSave && resultImg) ? 'pointer' : 'not-allowed',
                    boxShadow: (selectedCollectionForSave && resultImg) ? '0 2px 4px rgba(40,167,69,0.3)' : '0 2px 4px rgba(108,117,125,0.3)',
                    transition: 'all 0.2s',
                    minWidth: '70px'
                  }}
                  title={
                    !resultImg ? '변환 결과가 필요합니다' :
                    !selectedCollectionForSave ? '컬렉션을 선택해주세요' : 
                    '저장'
                  }
                >
                  저장
                </button>
              </div>
            </div>
          </div>
        )}

        {/* 컨트롤 섹션 */}
        <div style={virtualFittingStyles.controlsSection}>
          <h3 style={virtualFittingStyles.sectionTitle}>색상 변환 컨트롤</h3>
          
          <div style={virtualFittingStyles.controlsGrid}>
            {/* 1단계: 색상 개수 선택 & 추출 */}
            <div style={virtualFittingStyles.controlBox}>
              <h4 style={virtualFittingStyles.controlBoxHeader}>
                색상 개수 선택 & 추출
              </h4>
              
              <div style={virtualFittingStyles.controlBoxContent}>
                <div>
                  <div style={{ marginBottom: '1rem' }}>
                    <label style={{ 
                      display: 'block', 
                      marginBottom: '0.5rem', 
                      fontSize: '0.9rem', 
                      fontWeight: 500,
                      color: '#555',
                      textAlign: 'center'
                    }}>
                      추출할 색상 개수
                    </label>
                    <select
                      value={paletteCount}
                      onChange={(e) => handlePaletteCountChange(parseInt(e.target.value))}
                      style={{
                        width: '100%',
                        padding: '0.75rem',
                        border: '1px solid #ddd',
                        borderRadius: '6px',
                        fontSize: '0.9rem',
                        backgroundColor: '#fff',
                        textAlign: 'center',
                        fontWeight: 500,
                        marginBottom: '1rem'
                      }}
                    >
                      <option value={3}>3개 색상</option>
                      <option value={4}>4개 색상</option>
                      <option value={5}>5개 색상</option>
                      <option value={6}>6개 색상</option>
                      <option value={7}>7개 색상</option>
                      <option value={8}>8개 색상</option>
                    </select>
                  </div>

                  <div style={{
                    textAlign: 'center',
                    fontSize: '0.85rem',
                    color: '#666',
                    marginBottom: '1rem'
                  }}>
                    업로드된 이미지에서<br/>
                    {paletteCount}개의 색상을 추출합니다
                  </div>
                </div>
                
                <div>
                  <button
                    onClick={handleExtractPalette}
                    disabled={(!imageFile && !selectedImage) || paletteLoading}
                    style={{
                      width: '100%',
                      padding: '1.2rem 1rem',
                      backgroundColor: paletteLoading ? '#ccc' : '#ffaa77',
                      color: '#fff',
                      border: 'none',
                      borderRadius: '6px',
                      fontWeight: 600,
                      fontSize: '0.95rem',
                      cursor: ((!imageFile && !selectedImage) || paletteLoading) ? 'not-allowed' : 'pointer',
                      boxShadow: '0 2px 4px rgba(255,170,119,0.3)',
                      transition: 'all 0.2s'
                    }}
                  >
                    {paletteLoading ? '추출 중...' : '색상 추출'}
                  </button>
                </div>
              </div>
            </div>

            {/* 2단계: 색상 편집 & 전송 */}
            <div style={virtualFittingStyles.controlBox}>
              <h4 style={virtualFittingStyles.controlBoxHeader}>
                색상 편집 & 전송
              </h4>
              
              <div style={virtualFittingStyles.controlBoxContent}>
                {selectedPalette && selectedPalette.length > 0 ? (
                  <>
                    <div style={{
                      display: 'grid',
                      gridTemplateColumns: selectedPalette.length <= 3 ? 'repeat(2, 1fr)' : selectedPalette.length <= 6 ? 'repeat(3, 1fr)' : 'repeat(4, 1fr)',
                      gap: '0.4rem',
                      marginBottom: '0.8rem',
                      maxHeight: '140px',
                      overflowY: 'auto',
                      padding: '0.3rem'
                    }}>
                      {Array.isArray(selectedPalette) && selectedPalette.map((hex, index) => (
                        <div key={index} style={{
                          display: 'flex',
                          flexDirection: 'column',
                          alignItems: 'center',
                          gap: '0.25rem'
                        }}>
                          <div
                            style={{
                              width: '28px',
                              height: '28px',
                              backgroundColor: hex,
                              borderRadius: '4px',
                              border: '1px solid #ddd',
                              flexShrink: 0
                            }}
                          />
                          <input
                            type="color"
                            value={hex}
                            onChange={(e) => {
                              const newHex = e.target.value;
                              const r = parseInt(newHex.slice(1, 3), 16);
                              const g = parseInt(newHex.slice(3, 5), 16);
                              const b = parseInt(newHex.slice(5, 7), 16);
                              updatePaletteColor(index, { r, g, b });
                            }}
                            style={{
                              width: '100%',
                              height: '22px',
                              border: '1px solid #ddd',
                              borderRadius: '3px',
                              cursor: 'pointer',
                              padding: 0
                            }}
                          />
                        </div>
                      ))}
                    </div>
                    
                    {/* 색상 전송 버튼만 여기에 유지 */}
                    <button
                      onClick={handleTransfer}
                      disabled={transferLoading}
                      style={{
                        width: '100%',
                        padding: '1.2rem 1rem',
                        backgroundColor: transferLoading ? '#ccc' : '#ff9966',
                        color: '#fff',
                        border: 'none',
                        borderRadius: '6px',
                        fontWeight: 600,
                        fontSize: '0.95rem',
                        cursor: transferLoading ? 'not-allowed' : 'pointer',
                        boxShadow: '0 2px 4px rgba(255,153,102,0.3)',
                        transition: 'all 0.2s',
                        marginTop: '1rem'
                      }}
                    >
                      {transferLoading ? '전송 중...' : '색상 전송'}
                    </button>
                  </>
                ) : (
                  <div style={{
                    textAlign: 'center',
                    color: '#999',
                    fontSize: '0.9rem',
                    padding: '2rem 1rem',
                    backgroundColor: '#f8f9fa',
                    borderRadius: '6px',
                    border: '1px solid #e9ecef'
                  }}>
                    색상을 먼저 추출해주세요<br/>
                    <span style={{ fontSize: '0.8rem', color: '#aaa' }}>
                      추출된 색상이 여기에 표시됩니다
                    </span>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* 사이드바 (조건부 렌더링) */}
      {sidebarVisible && (
        <CollectionTabs
          activeTab={activeTab}
          setActiveTab={setActiveTab}
          collections={collections}
          imageCollections={imageCollections}
          selectedImageCollection={selectedImageCollection}
          selectedImage={selectedImage}
          loading={loading}
          imageLoading={imageLoading}
          error={error}
          handleLoadCollection={handleLoadCollection}
          handleLoadImageCollection={handleLoadImageCollection}
          handleSelectImageCollection={handleSelectImageCollection}
          handleSelectImage={handleSelectImage}
          setSelectedPalette={setSelectedPalette}
          setEditedPalette={setEditedPalette}
          hexToRgb={hexToRgb}
          styles={virtualFittingStyles}
        />
      )}
    </div>
  );
}

export default VirtualFitting;
