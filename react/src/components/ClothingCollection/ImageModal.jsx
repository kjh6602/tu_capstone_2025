import React from 'react';
import { getImageUrl, handleClothingImageError } from '../../utils/imageUtils';
import styles from '../../styles/ClothingCollectionDetail.module.css';

export default function ImageModal({ imageParams, onClose }) {
  if (!imageParams) return null;

  const { type, seed1, seed2, content, style, c0, c1, c6, image_url } = imageParams;

  return (
    <div className={styles.modalOverlay} onClick={onClose}>
      <div className={styles.modalContent} onClick={(e) => e.stopPropagation()}>
        <div className={styles.modalHeader}>
          <h3>이미지 파라미터 정보</h3>
          <button className={styles.closeButton} onClick={onClose}>
            ×
          </button>
        </div>
        
        <div className={styles.modalBody}>
          <div className={styles.imagePreview}>
            <img
              src={getImageUrl(image_url)}
              alt="Generated image"
              className={styles.previewImage}
              onError={handleClothingImageError}
            />
          </div>
          
          <div className={styles.parameters}>
            <h4>생성 파라미터</h4>
            <div className={styles.parameterGrid}>
              <div className={styles.parameterItem}>
                <label>Seed 1:</label>
                <span>{seed1}</span>
              </div>
              <div className={styles.parameterItem}>
                <label>Seed 2:</label>
                <span>{seed2}</span>
              </div>
              <div className={styles.parameterItem}>
                <label>Content:</label>
                <span>{content}</span>
              </div>
              <div className={styles.parameterItem}>
                <label>Style:</label>
                <span>{style}</span>
              </div>
              <div className={styles.parameterItem}>
                <label>디자인 파라미터 C0:</label>
                <span>{c0}</span>
              </div>
              <div className={styles.parameterItem}>
                <label>디자인 파라미터 C1:</label>
                <span>{c1}</span>
              </div>
              <div className={styles.parameterItem}>
                <label>디자인 파라미터 C6:</label>
                <span>{c6}</span>
              </div>
            </div>
            
            <div className={styles.parameterNote}>
              <p>💡 이 파라미터들을 사용하여 비슷한 스타일의 이미지를 다시 생성할 수 있습니다.</p>
            </div>
          </div>
        </div>
        
        <div className={styles.modalFooter}>
          <button className={styles.closeModalButton} onClick={onClose}>
            닫기
          </button>
        </div>
      </div>
    </div>
  );
}
