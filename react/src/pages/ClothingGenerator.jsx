import React from 'react';
import { useClothingGenerator } from '../hooks/useClothingGenerator';
import SeedInputs from '../components/ClothingForm/SeedInputs';
import ParameterSlider from '../components/ClothingForm/ParameterSlider';
import WarningMessages from '../components/ClothingForm/WarningMessages';
import ImageResults from '../components/ResultDisplay/ImageResults';
import styles from '../styles/ClothingGenerator.module.css';

function ClothingGenerator() {
  const {
    // 상태
    params,
    images,
    loading,
    collections,
    selectedCollectionForSave,
    newCollectionName,
    showCreateCollection,
    savedImageId,
    saveLoading,
    warnings,
    
    // 상태 설정 함수들
    setSelectedCollectionForSave,
    setNewCollectionName,
    setShowCreateCollection,
    
    // 액션 함수들
    handleGenerate,
    createNewCollection,
    handleSaveToCollection,
    handleParamChange,
    handleReset,
    handleDownload
  } = useClothingGenerator();

  return (
    <div className={styles.container}>
      <div className={styles.mainWrapper}>
        {/* 왼쪽: 파라미터 조절 패널 */}
        <div className={styles.leftPanel}>
          <div className={styles.panelHeader}>
            <h3 className={styles.panelTitle}>디자인 조절 패널</h3>
          </div>
          
          {/* 시드값 섹션 */}
          <SeedInputs 
            seed1={params.seed1}
            seed2={params.seed2}
            onSeedChange={handleParamChange}
          />

          {/* 블렌딩 섹션 */}
          <div className={styles.blendingSection}>
            <h4 className={`${styles.sectionTitle} ${styles.blendingTitle}`}>스타일 블렌딩</h4>
            <ParameterSlider 
              paramKey="content" 
              value={params.content} 
              onChange={handleParamChange} 
            />
            <ParameterSlider 
              paramKey="style" 
              value={params.style} 
              onChange={handleParamChange} 
            />
          </div>

          {/* 세부 조정 섹션 */}
          <div className={styles.detailSection}>
            <h4 className={`${styles.sectionTitle} ${styles.detailTitle}`}>세부 디자인 조정</h4>
            <ParameterSlider 
              paramKey="c0" 
              value={params.c0} 
              onChange={handleParamChange} 
            />
            <ParameterSlider 
              paramKey="c1" 
              value={params.c1} 
              onChange={handleParamChange} 
            />
            <ParameterSlider 
              paramKey="c6" 
              value={params.c6} 
              onChange={handleParamChange} 
            />
          </div>

          {/* 경고 메시지 */}
          <WarningMessages warnings={warnings} />

          {/* 결과 관리 섹션 */}
          {images.output && (
            <div className={styles.resultManagement}>
              <h4 className={styles.sectionTitle} style={{ color: '#ff543e' }}>결과 관리</h4>
              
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
                          const collection = collections.find(col => col.id === collectionId);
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
                        {collections.map(collection => {
                          const count = collection.image_count || collection.items?.length || 0;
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
                    onClick={handleSaveToCollection}
                    disabled={!selectedCollectionForSave || saveLoading}
                    style={{
                      padding: '0.5rem 1rem',
                      backgroundColor: (selectedCollectionForSave && !saveLoading) ? '#28a745' : '#6c757d',
                      color: '#fff',
                      border: 'none',
                      borderRadius: '4px',
                      fontWeight: 600,
                      fontSize: '0.85rem',
                      cursor: (selectedCollectionForSave && !saveLoading) ? 'pointer' : 'not-allowed',
                      boxShadow: (selectedCollectionForSave && !saveLoading) ? '0 2px 4px rgba(40,167,69,0.3)' : '0 2px 4px rgba(108,117,125,0.3)',
                      transition: 'all 0.2s',
                      minWidth: '70px'
                    }}
                  >
                    {saveLoading ? '저장 중...' : '저장'}
                  </button>
                </div>
              </div>
              
              {savedImageId && (
                <div style={{
                  marginTop: '0.5rem',
                  padding: '0.5rem',
                  backgroundColor: '#d4edda',
                  color: '#155724',
                  borderRadius: '4px',
                  fontSize: '0.8rem'
                }}>
                  ✅ 이미지가 성공적으로 저장되었습니다! (ID: {savedImageId})
                </div>
              )}
            </div>
          )}

          {/* 버튼 */}
          <div className={styles.buttonSection}>
            <button 
              onClick={handleGenerate} 
              disabled={loading} 
              className={styles.generateButton}
            >
              {loading ? '생성 중...' : '이미지 생성'}
            </button>
            <button 
              onClick={handleReset} 
              className={styles.resetButton}
            >
              초기화
            </button>
            <button 
              onClick={handleDownload} 
              disabled={!images.output} 
              className={styles.downloadButton}
            >
              다운로드
            </button>
          </div>
        </div>

        {/* 오른쪽: 결과 미리보기 */}
        <div className={styles.rightPanel}>
          <h3 className={styles.panelTitle}>결과 미리보기</h3>
          <ImageResults images={images} />
        </div>
      </div>
    </div>
  );
}

export default ClothingGenerator;
