import React from 'react';
import { useClothingGenerator } from '../hooks/useClothingGenerator';
import SeedInputs from '../components/ClothingForm/SeedInputs';
import ParameterSlider from '../components/ClothingForm/ParameterSlider';
import WarningMessages from '../components/ClothingForm/WarningMessages';
import CollectionSelector from '../components/ClothingForm/CollectionSelector';
import ImageResults from '../components/ResultDisplay/ImageResults';
import styles from '../styles/ClothingGenerator.module.css';

function ClothingGenerator() {
  const {
    // 상태
    params,
    images,
    loading,
    collections,
    selectedCollection,
    newCollectionName,
    showCreateCollection,
    savedImageId,
    saveLoading,
    warnings,
    
    // 상태 설정 함수들
    setSelectedCollection,
    setNewCollectionName,
    setShowCreateCollection,
    
    // 액션 함수들
    handleGenerate,
    handleCreateCollection,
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

          {/* 컬렉션 저장 섹션 */}
          <CollectionSelector
            collections={collections}
            selectedCollection={selectedCollection}
            setSelectedCollection={setSelectedCollection}
            newCollectionName={newCollectionName}
            setNewCollectionName={setNewCollectionName}
            showCreateCollection={showCreateCollection}
            setShowCreateCollection={setShowCreateCollection}
            onSave={handleSaveToCollection}
            onCreateCollection={handleCreateCollection}
            saveLoading={saveLoading}
            savedImageId={savedImageId}
          />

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
