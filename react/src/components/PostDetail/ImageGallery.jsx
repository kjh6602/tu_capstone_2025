import React from 'react';
import { getImageUrl, handleImageError } from '../../utils/imageUtils';

const ImageGallery = ({
  images,
  showImageParams,
  setShowSaveModal,
  setShowSaveImageModal,
  downloadImage,
  styles,
  sectionTitle
}) => {
  return (
    <div className={styles.imageGallery}>
      {sectionTitle && <h3 className={styles.sectionTitle}>{sectionTitle}</h3>}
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
                onClick={() => {
                  const imageUrl = getImageUrl(image.image_url);
                  const imageName = `generated_image_${image.seed1 || 'unknown'}_${image.seed2 || 'unknown'}`;
                  downloadImage(imageUrl, imageName);
                }}
                className={styles.saveToPaletteBtn}
              >
                다운로드
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default ImageGallery; 