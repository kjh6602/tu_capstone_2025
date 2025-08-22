import React from 'react';
import { getImageUrl, handleImageError } from '../../utils/imageUtils';

const ImageGallery = ({
  images,
  showImageParams,
  setShowSaveModal,
  setShowSaveImageModal,
  styles
}) => {
  return (
    <div className={styles.imageGallery}>
      <h4 className={styles.sectionTitle}>첨부된 이미지</h4>
      <div className={styles.imagesContainer}>
        {images.map((image, index) => (
          <div key={index} className={styles.imageItem}>
            <img
              src={getImageUrl(image.image_url)}
              alt={`첨부 이미지 ${index + 1}`}
              className={styles.postImage}
              onError={handleImageError}
            />
            <div className={styles.imageActions}>
              <button
                onClick={() => showImageParams(image)}
                className={styles.showParamsBtn}
              >
                파라미터 보기
              </button>
              <button
                onClick={() => setShowSaveModal(image)}
                className={styles.saveToCollectionBtn}
              >
                컬렉션에 저장
              </button>
              <button
                onClick={() => setShowSaveImageModal({ image_url: getImageUrl(image.image_url) })}
                className={styles.saveToPaletteBtn}
              >
                이미지 저장
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default ImageGallery; 