import React from 'react';
import { getImageUrl, handleClothingImageError } from '../../utils/imageUtils';
import styles from '../../styles/ClothingCollectionDetail.module.css';

export default function ImageGallery({ 
  collection, 
  showImageParams, 
  deleteImage, 
  downloadImage 
}) {
  if (!collection || !collection.items || collection.items.length === 0) {
    return (
      <div className={styles.emptyGallery}>
        <p>저장된 이미지가 없습니다.</p>
      </div>
    );
  }

  return (
    <div className={styles.gallery}>
      <div className={styles.galleryGrid}>
        {collection.items.map((item) => {
          const imageData = item.image_data || item;
          const imageType = imageData.image_type || 'unknown';
          
          return (
            <div key={item.id || item.image_id} className={styles.imageCard}>
              <div className={styles.imageContainer}>
                <img
                  src={getImageUrl(imageData.image_url)}
                  alt={`Generated image ${item.id}`}
                  className={styles.galleryImage}
                  onError={handleClothingImageError}
                  onClick={() => {
                    console.log('이미지 클릭:', imageData);
                    console.log('이미지 타입:', imageType);
                    
                    // AI 생성 이미지인 경우만 파라미터 표시
                    if (imageType === 'ai_generated') {
                      showImageParams({
                        type: 'generated',
                        ...imageData
                      });
                    } else if (imageType === 'color_changed') {
                      alert('색상변경 이미지는 파라미터 정보가 없습니다.');
                    } else {
                      // 기타 이미지 타입
                      showImageParams({
                        type: 'upload',
                        ...imageData
                      });
                    }
                  }}
                />
                
                {/* 원작자 표시 */}
                {(imageData.original_creator) && (
                  <div className={styles.creatorBadge}>
                    원작자: {imageData.original_creator}
                  </div>
                )}
                
                {/* 이미지 타입 표시 */}
                <div className={styles.imageTypeBadge}>
                  {imageType === 'ai_generated' ? 'AI 생성' : 
                   imageType === 'color_changed' ? '색상변경' : '업로드'}
                </div>
              </div>
              
              <div className={styles.imageActions}>
                <button
                  className={styles.actionButton}
                  onClick={() => downloadImage(imageData.image_url, `image_${item.id}`)}
                  title="다운로드"
                >
                  📥
                </button>
                <button
                  className={styles.actionButton}
                  onClick={() => deleteImage(item.id || item.image_id)}
                  title="삭제"
                >
                  🗑️
                </button>
              </div>
              
              <div className={styles.imageInfo}>
                <p className={styles.imageId}>ID: {item.id || item.image_id}</p>
                {imageData.created_at && (
                  <p className={styles.imageDate}>
                    {new Date(imageData.created_at).toLocaleDateString()}
                  </p>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
