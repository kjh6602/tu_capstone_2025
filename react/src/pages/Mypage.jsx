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
          <div className={styles.tabContent}>
            {likes.length === 0 ? (
              <p style={{ 
                textAlign: 'center', 
                color: '#6c757d', 
                fontSize: '16px',
                marginTop: '40px'
              }}>
                좋아요 한 글이 없습니다.
              </p>
            ) : (
              <div className={styles.postsGrid}>
                {Array.isArray(likes) && likes.map(post => {
                  // 첫 번째 이미지 찾기
                  const firstImage = post.images && post.images.length > 0 
                    ? post.images[0].image_url 
                    : post.attached_images && post.attached_images.length > 0 
                      ? post.attached_images[0].image_url 
                      : null;

                  return (
                    <div 
                      key={post.id} 
                      className={styles.postCard}
                      onClick={() => handlePostClick(post.id)}
                    >
                      {/* 이미지 섹션 */}
                      <div className={styles.postImageContainer}>
                        {firstImage ? (
                          <img
                            className={styles.postImage}
                            src={getImageUrl(firstImage)}
                            alt={post.title}
                            onError={handleImageError}
                          />
                        ) : (
                          <div className={styles.postPlaceholder}>
                            📝
                          </div>
                        )}
                      </div>

                      {/* 콘텐츠 섹션 */}
                      <div className={styles.postContent}>
                        <h3 className={styles.postTitle}>{post.title}</h3>
                        <p className={styles.postExcerpt}>
                          {post.content.length > 150 
                            ? `${post.content.substring(0, 150)}...`
                            : post.content
                          }
                        </p>
                                                 <div className={styles.postMeta}>
                           <span className={styles.postDate}>
                             {dayjs(post.created_at).fromNow()}
                           </span>
                           <div className={styles.postLikes}>
                             <span className={styles.likesItem}>
                               <span className={styles.iconHeart}>♥</span>
                               <span>{post.likes_count || 0}</span>
                             </span>
                             <span className={styles.viewsItem}>
                               <span className={styles.iconEye}>⦿</span>
                               <span>{post.view_count || 0}</span>
                             </span>
                           </div>
                         </div>
                      </div>
                    </div>
                  );
                })}
              </div>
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
                {Array.isArray(collections) && collections.map(item => (
                  <div
                    key={item.collection_id}
                    className={styles.paletteCard}
                    onClick={() => handlePaletteClick(item.collection_id)}
                  >
                    {Array.isArray(item.colors) && item.colors.map((hex, idx) => (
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
                {Array.isArray(clothingCollections) && clothingCollections.map(collection => (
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
                    
                    {Array.isArray(collection.items) && collection.items.length > 0 && (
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
                                  console.log('이미지 파라미터 표시 - 전체 아이템:', item);
                                  console.log('이미지 타입:', item.image_data?.image_type);
                                  
                                  // AI 생성 이미지인 경우만 파라미터 표시
                                  if (item.image_type === 'generated' && item.image_data && item.image_data.image_type === 'ai_generated') {
                                    showImageParams({
                                      type: 'generated',
                                      ...item.image_data
                                    });
                                  } else if (item.image_type === 'generated' && item.image_data && item.image_data.image_type === 'color_changed') {
                                    // 색상변경 이미지는 파라미터 표시하지 않음
                                    alert('색상변경 이미지는 파라미터 정보가 없습니다.');
                                  } else {
                                    showImageParams({
                                      type: 'upload',
                                      ...item.image_data
                                    });
                                  }
                                }}
                                onError={handleClothingImageError}
                              />
                              {(item.image_data?.original_creator || item.original_creator) && (
                                <div className={styles.creatorBadge}>
                                  원작자: {item.image_data?.original_creator || item.original_creator}
                                </div>
                              )}
                            </div>
                          );
                        })}
                        {Array.isArray(collection.items) && collection.items.length > 3 && (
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
              {selectedImageParams.type === 'generated' ? (
                <>
                  {selectedImageParams.seed1 !== undefined && (
                    <div><strong>Seed1:</strong> {selectedImageParams.seed1}</div>
                  )}
                  {selectedImageParams.seed2 !== undefined && (
                    <div><strong>Seed2:</strong> {selectedImageParams.seed2}</div>
                  )}
                  {selectedImageParams.content !== undefined && (
                    <div><strong>Content (구조):</strong> {selectedImageParams.content}</div>
                  )}
                  {selectedImageParams.style !== undefined && (
                    <div><strong>Style (스타일):</strong> {selectedImageParams.style}</div>
                  )}
                  {selectedImageParams.c0 !== undefined && (
                    <div><strong>C0 (소매&사이즈):</strong> {selectedImageParams.c0}</div>
                  )}
                  {selectedImageParams.c1 !== undefined && (
                    <div><strong>C1 (드레스↔재킷):</strong> {selectedImageParams.c1}</div>
                  )}
                  {selectedImageParams.c6 !== undefined && (
                    <div><strong>C6 (목선높이):</strong> {selectedImageParams.c6}</div>
                  )}
                  {(!selectedImageParams.seed1 && !selectedImageParams.seed2 && !selectedImageParams.content && 
                   !selectedImageParams.style && !selectedImageParams.c0 && !selectedImageParams.c1 && 
                   !selectedImageParams.c6) && (
                    <div className={styles.noParams}>
                      <div>AI 생성 이미지이지만 파라미터 정보를 찾을 수 없습니다.</div>
                      <div style={{ marginTop: '8px', fontSize: '12px', color: '#666' }}>
                        디버그 정보: {JSON.stringify(selectedImageParams, null, 2)}
                      </div>
                    </div>
                  )}
                </>
              ) : (
                <div className={styles.noParams}>일반 업로드 이미지입니다.</div>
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
