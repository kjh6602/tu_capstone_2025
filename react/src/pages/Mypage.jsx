// src/pages/MyPage.jsx
import React from 'react';
import dayjs from 'dayjs';
import relativeTime from 'dayjs/plugin/relativeTime';
import { useMypage } from '../hooks/useMypage';
import ProfileHeader from '../components/Mypage/ProfileHeader';
import TabNavigation from '../components/Mypage/TabNavigation';
import PostsTab from '../components/Mypage/PostsTab';
import styles from '../styles/Mypage.module.css';
import { getImageUrl, handleImageError, handleClothingImageError, getClothingImageUrl } from '../utils/imageUtils';

dayjs.extend(relativeTime);

export default function MyPage() {
  const {
    // 상태
    user,
    activeTab,
    posts,
    likes,
    collections,
    clothingCollections,
    error,
    uploading,
    selectedImageParams,

    // 상태 설정 함수
    setSelectedImageParams,

    // 액션 함수
    handleAvatarUpload,
    handleEditProfile,
    handlePostClick,
    handlePaletteClick,
    handleClothingCollectionClick,
    showImageParams,
    handleTabChange
  } = useMypage();

  if (error) {
    return <div className={styles.container}><p>{error}</p></div>;
  }

  return (
    <div className={styles.container}>
      <ProfileHeader
        user={user}
        uploading={uploading}
        handleAvatarUpload={handleAvatarUpload}
        handleEditProfile={handleEditProfile}
      />

      <TabNavigation
        activeTab={activeTab}
        handleTabChange={handleTabChange}
      />

      <section className={styles.tabContent}>
        {/* 내 글 탭 */}
        {activeTab === 'posts' && (
          <PostsTab
            posts={posts}
            handlePostClick={handlePostClick}
          />
        )}

        {/* 좋아요 한 글 탭 */}
        {activeTab === 'likes' && (
          <div>
            {likes.length === 0 ? (
              <p>좋아요 한 글이 없습니다.</p>
            ) : (
              likes.map(post => (
                <div 
                  key={post.id} 
                  className={styles.card}
                  onClick={() => handlePostClick(post.id)}
                >
                  <h3>{post.title}</h3>
                  <p>{post.content.substring(0, 100)}...</p>
                  <small>{dayjs(post.created_at).fromNow()}</small>
                </div>
              ))
            )}
          </div>
        )}

        {/* 팔레트 컬렉션 탭 */}
        {activeTab === 'collections' && (
          <div>
            {collections.length === 0 ? (
              <p>저장된 팔레트 컬렉션이 없습니다.</p>
            ) : (
              <div className={styles.paletteGrid}>
                {collections.map(item => (
                  <div
                    key={item.collection_id}
                    className={styles.paletteCard}
                    onClick={() => handlePaletteClick(item.collection_id)}
                  >
                    {item.colors.map((hex, idx) => (
                      <div
                        key={idx}
                        style={{
                          backgroundColor: hex,
                          height: `${100 / item.colors.length}%`,
                          borderBottom: idx < item.colors.length - 1 ? '1px solid #f3f3f3' : 'none'
                        }}
                      />
                    ))}
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* 의상 컬렉션 탭 */}
        {activeTab === 'clothing' && (
          <div>
            {clothingCollections.length === 0 ? (
              <p>저장된 의상 컬렉션이 없습니다.</p>
            ) : (
              <div className={styles.clothingGrid}>
                {clothingCollections.map(collection => (
                  <div
                    key={collection.id}
                    className={styles.clothingCollectionCard}
                    onClick={() => handleClothingCollectionClick(collection.id)}
                  >
                    <h3 className={styles.collectionTitle}>{collection.name}</h3>
                    <div className={styles.collectionMeta}>
                      <span>{collection.items?.length || 0}개 이미지</span>
                      <span>{dayjs(collection.created_at).fromNow()}</span>
                    </div>
                    
                    {collection.items && collection.items.length > 0 && (
                      <div className={styles.imagePreview}>
                        {collection.items.slice(0, 3).map((item, index) => {
                          console.log(`의상 컬렉션 아이템 ${index} 전체:`, item);
                          console.log(`의상 컬렉션 아이템 ${index} image 객체:`, item.image);
                          
                          return (
                            <div key={index} className={styles.imageContainer}>
                              <img
                                src={getClothingImageUrl(item)}
                                alt={`Generated clothing ${index + 1}`}
                                className={styles.previewImage}
                                onClick={(e) => {
                                  e.stopPropagation();
                                  showImageParams(item.image || item);
                                }}
                                onError={handleClothingImageError}
                              />
                              {item.original_creator && (
                                <div className={styles.creatorBadge}>
                                  원작자: {item.original_creator}
                                </div>
                              )}
                            </div>
                          );
                        })}
                        {collection.items.length > 3 && (
                          <div className={styles.moreImages}>
                            +{collection.items.length - 3}개 더
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </section>

      {/* 이미지 파라미터 모달 */}
      {selectedImageParams && (
        <div className={styles.modal} onClick={() => setSelectedImageParams(null)}>
          <div className={styles.modalContent} onClick={(e) => e.stopPropagation()}>
            <h3>생성 파라미터 값</h3>
            <div className={styles.paramGrid}>
              <div><strong>Seed1:</strong> {selectedImageParams.seed1}</div>
              <div><strong>Seed2:</strong> {selectedImageParams.seed2}</div>
              <div><strong>Content (구조):</strong> {selectedImageParams.content}</div>
              <div><strong>Style (스타일):</strong> {selectedImageParams.style}</div>
              {selectedImageParams.c0 !== undefined && (
                <div><strong>C0 (소매&사이즈):</strong> {selectedImageParams.c0}</div>
              )}
              {selectedImageParams.c1 !== undefined && (
                <div><strong>C1 (드레스↔재킷):</strong> {selectedImageParams.c1}</div>
              )}
              {selectedImageParams.c6 !== undefined && (
                <div><strong>C6 (목선높이):</strong> {selectedImageParams.c6}</div>
              )}
            </div>
            {selectedImageParams.original_creator && (
              <div className={styles.originalCreator}>
                <strong>원작자:</strong> {selectedImageParams.original_creator}
              </div>
            )}
            <button 
              onClick={() => setSelectedImageParams(null)}
              className={styles.closeButton}
            >
              닫기
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
