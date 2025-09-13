import React from 'react';
import { useClothingCollectionDetail } from '../hooks/useClothingCollectionDetail';
import CollectionHeader from '../components/ClothingCollection/CollectionHeader';
import ImageGallery from '../components/ClothingCollection/ImageGallery';
import ImageModal from '../components/ClothingCollection/ImageModal';
import styles from '../styles/ClothingCollectionDetail.module.css';

export default function ClothingCollectionDetail() {
  const {
    // 상태
    collection,
    loading,
    error,
    selectedImageParams,
    editingCollection,
    collectionForm,
    saving,

    // 상태 설정 함수
    setSelectedImageParams,
    setCollectionForm,

    // 액션 함수
    showImageParams,
    deleteImage,
    toggleEditMode,
    saveCollection,
    deleteCollection,
    downloadImage,
    goBack
  } = useClothingCollectionDetail();

  if (loading) {
    return (
      <div className={styles.container}>
        <div className={styles.loading}>
          <p>컬렉션을 불러오는 중...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className={styles.container}>
        <div className={styles.error}>
          <p>{error}</p>
          <button onClick={goBack} className={styles.backButton}>
            뒤로가기
          </button>
        </div>
      </div>
    );
  }

  if (!collection) {
    return (
      <div className={styles.container}>
        <div className={styles.notFound}>
          <p>컬렉션을 찾을 수 없습니다.</p>
          <button onClick={goBack} className={styles.backButton}>
            뒤로가기
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className={styles.container}>
      <CollectionHeader
        collection={collection}
        editingCollection={editingCollection}
        collectionForm={collectionForm}
        setCollectionForm={setCollectionForm}
        saving={saving}
        toggleEditMode={toggleEditMode}
        saveCollection={saveCollection}
        deleteCollection={deleteCollection}
        goBack={goBack}
      />

      <div className={styles.content}>
        <ImageGallery
          collection={collection}
          showImageParams={showImageParams}
          deleteImage={deleteImage}
          downloadImage={downloadImage}
        />
      </div>

      {/* 이미지 파라미터 모달 */}
      {selectedImageParams && (
        <ImageModal
          imageParams={selectedImageParams}
          onClose={() => setSelectedImageParams(null)}
        />
      )}
    </div>
  );
}
