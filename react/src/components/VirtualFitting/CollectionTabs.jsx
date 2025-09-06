import React from 'react';
import { getImageUrl, handleImageError } from '../../utils/imageUtils';

const CollectionTabs = ({
  activeTab,
  setActiveTab,
  collections,
  imageCollections,
  selectedImageCollection,
  selectedImage,
  loading,
  imageLoading,
  error,
  handleLoadCollection,
  handleLoadImageCollection,
  handleSelectImageCollection,
  handleSelectImage,
  setSelectedPalette,
  setEditedPalette,
  hexToRgb,
  styles
}) => {
  return (
    <div style={styles.sidebar}>
      <div style={styles.tabContainer}>
        <div
          style={{
            ...styles.tab,
            ...(activeTab === 'palette' ? styles.activeTab : {})
          }}
          onClick={() => setActiveTab('palette')}
        >
          팔레트
        </div>
        <div
          style={{
            ...styles.tab,
            ...(activeTab === 'image' ? styles.activeTab : {})
          }}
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
            <p style={{ fontSize: '0.95rem', color: '#666', marginTop: 24 }}>
              저장된 팔레트 컬렉션이 없습니다.
            </p>
          )}
          <div style={styles.cardList}>
            {Array.isArray(collections) && collections.map(item => (
              <div
                key={item.collection_id}
                style={styles.card}
                onClick={() => {
                  setEditedPalette(Array.isArray(item.colors) ? item.colors.map(hexToRgb) : []);
                  setSelectedPalette(Array.isArray(item.colors) ? item.colors : []);
                }}
              >
                {Array.isArray(item.colors) && item.colors.map((hex, idx) => (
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
                <p style={{ fontSize: '0.95rem', color: '#666', marginTop: 24 }}>
                  저장된 이미지 컬렉션이 없습니다.
                </p>
              )}
              <div style={styles.cardList}>
                {Array.isArray(imageCollections) && imageCollections.map(collection => (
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
            <>
              <button
                onClick={() => handleSelectImageCollection(null)}
                style={styles.backButton}
              >
                ← 컬렉션 목록으로 돌아가기
              </button>
              <h4 style={{ margin: '0 0 1rem', fontSize: '1rem', color: '#333' }}>
                {selectedImageCollection.name}
              </h4>
              <div style={styles.cardList}>
                {Array.isArray(selectedImageCollection.images) && selectedImageCollection.images.map(image => (
                  <div
                    key={image.id}
                    style={{
                      ...styles.imageCard,
                      ...(selectedImage && selectedImage.id === image.id ? styles.selectedImageCard : {})
                    }}
                    onClick={() => handleSelectImage(image)}
                  >
                    <img 
                      src={getImageUrl(image.image_url)} 
                      alt="Generated clothing"
                      style={styles.cardImage}
                      onError={handleImageError}
                    />
                                          <div style={styles.cardContent}>
                      {image.parameters ? (
                        <>
                          <div>Style: {image.parameters.style}</div>
                          <div>Content: {image.parameters.content}</div>
                        </>
                      ) : (
                        <div>일반 이미지</div>
                      )}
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
  );
};

export default CollectionTabs; 