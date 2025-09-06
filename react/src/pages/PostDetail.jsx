import React from 'react';
import { usePostDetail } from '../hooks/usePostDetail';
import PostContent from '../components/PostDetail/PostContent';
import ImageGallery from '../components/PostDetail/ImageGallery';
import CommentSection from '../components/PostDetail/CommentSection';
import SaveModal from '../components/PostDetail/SaveModal';
import { getImageUrl, handleImageError } from '../utils/imageUtils';
import styles from '../styles/PostDetail.module.css';

const PostDetail = () => {
  const {
    // 상태
    post,
    loading,
    error,
    isEditing,
    editPost,
    previewImage,
    fileName,
    comments,
    newComment,
    currentUser,
    editingCommentId,
    editedCommentContent,
    likesCount,
    isLiked,
    viewCount,
    collections,
    paletteCollections,
    selectedImageParams,
    showSaveModal,
    showSaveImageModal,
    showCreateCollection,
    newCollectionName,
    isAuthor,
    
    // 상태 설정 함수
    setNewComment,
    setEditedCommentContent,
    setSelectedImageParams,
    setShowSaveModal,
    setShowSaveImageModal,
    setShowCreateCollection,
    setNewCollectionName,
    
    // 액션 함수
    handleChange,
    handleFileChange,
    handleEdit,
    handleCancelEdit,
    handleUpdate,
    handleDelete,
    handleLike,
    handleAddComment,
    handleEditComment,
    handleUpdateComment,
    handleDeleteComment,
    saveImageToCollection,
    createNewCollection,
    saveImageToPaletteCollection,
    showImageParams,
    downloadImage
  } = usePostDetail();

  return (
    <div className={styles.container}>
      {loading || !post ? (
        <p className={styles.loadingText}>로딩 중...</p>
      ) : error ? (
        <p className={styles.errorText}>{error}</p>
      ) : (
        <div className={styles.postDetail}>
          <PostContent
            post={post}
            isEditing={isEditing}
            editPost={editPost}
            previewImage={previewImage}
            fileName={fileName}
            isAuthor={isAuthor}
            likesCount={likesCount}
            isLiked={isLiked}
            viewCount={viewCount}
            handleChange={handleChange}
            handleFileChange={handleFileChange}
            handleEdit={handleEdit}
            handleCancelEdit={handleCancelEdit}
            handleUpdate={handleUpdate}
            handleDelete={handleDelete}
            handleLike={handleLike}
            styles={styles}
          />

          {/* 일반 업로드 이미지 표시 */}
          {(post.images && post.images.length > 0) && (
            <div className={styles.imageGallery}>
              <h3 className={styles.sectionTitle}>업로드 이미지</h3>
              <div className={styles.imagesContainer}>
                {Array.isArray(post.images) && post.images.map((image, index) => (
                  <div key={index} className={styles.imageItem}>
                                         <img
                       className={styles.postImage}
                       src={getImageUrl(image.image_url)}
                       alt={`업로드 이미지 ${index + 1}`}
                       onError={handleImageError}
                     />
                                         <div className={styles.imageActions}>
                       <button
                         className={styles.saveToCollectionBtn}
                         onClick={() => setShowSaveModal({
                           id: image.id,
                           image_url: image.image_url,
                           type: 'upload'
                         })}
                       >
                         컬렉션에 저장
                       </button>
                       <button
                         className={styles.saveToPaletteBtn}
                         onClick={() => downloadImage(getImageUrl(image.image_url), `post-image-${index + 1}`)}
                       >
                         다운로드
                       </button>
                     </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* AI 생성 이미지 표시 */}
          {(post.attached_images && post.attached_images.length > 0) && (
            <ImageGallery
              images={post.attached_images}
              showImageParams={showImageParams}
              setShowSaveModal={setShowSaveModal}
              setShowSaveImageModal={setShowSaveImageModal}
              downloadImage={downloadImage}
              styles={styles}
              sectionTitle="AI 생성 이미지"
            />
          )}

          <CommentSection
            comments={comments}
            newComment={newComment}
            setNewComment={setNewComment}
            currentUser={currentUser}
            editingCommentId={editingCommentId}
            editedCommentContent={editedCommentContent}
            setEditedCommentContent={setEditedCommentContent}
            handleAddComment={handleAddComment}
            handleEditComment={handleEditComment}
            handleUpdateComment={handleUpdateComment}
            handleDeleteComment={handleDeleteComment}
            styles={styles}
          />

          <SaveModal
            showSaveModal={showSaveModal}
            showSaveImageModal={showSaveImageModal}
            showCreateCollection={showCreateCollection}
            newCollectionName={newCollectionName}
            collections={collections}
            paletteCollections={paletteCollections}
            setShowSaveModal={setShowSaveModal}
            setShowSaveImageModal={setShowSaveImageModal}
            setShowCreateCollection={setShowCreateCollection}
            setNewCollectionName={setNewCollectionName}
            saveImageToCollection={saveImageToCollection}
            createNewCollection={createNewCollection}
            saveImageToPaletteCollection={saveImageToPaletteCollection}
          />

          {/* 이미지 파라미터 모달 */}
          {selectedImageParams && (
            <div className={styles.modal} onClick={() => setSelectedImageParams(null)}>
              <div className={styles.modalContent} onClick={(e) => e.stopPropagation()}>
                <h3>생성 파라미터 값</h3>
                <div className={styles.paramsGrid}>
                  <div className={styles.paramItem}>
                    <span className={styles.paramLabel}>Seed1:</span>
                    <span className={styles.paramValue}>{selectedImageParams.seed1}</span>
                  </div>
                  <div className={styles.paramItem}>
                    <span className={styles.paramLabel}>Seed2:</span>
                    <span className={styles.paramValue}>{selectedImageParams.seed2}</span>
                  </div>
                  <div className={styles.paramItem}>
                    <span className={styles.paramLabel}>Content (구조):</span>
                    <span className={styles.paramValue}>{selectedImageParams.content}</span>
                  </div>
                  <div className={styles.paramItem}>
                    <span className={styles.paramLabel}>Style (스타일):</span>
                    <span className={styles.paramValue}>{selectedImageParams.style}</span>
                  </div>
                  {selectedImageParams.c0 !== undefined && (
                    <div className={styles.paramItem}>
                      <span className={styles.paramLabel}>C0 (소매&사이즈):</span>
                      <span className={styles.paramValue}>{selectedImageParams.c0}</span>
                    </div>
                  )}
                  {selectedImageParams.c1 !== undefined && (
                    <div className={styles.paramItem}>
                      <span className={styles.paramLabel}>C1 (드레스↔재킷):</span>
                      <span className={styles.paramValue}>{selectedImageParams.c1}</span>
                    </div>
                  )}
                  {selectedImageParams.c6 !== undefined && (
                    <div className={styles.paramItem}>
                      <span className={styles.paramLabel}>C6 (목선높이):</span>
                      <span className={styles.paramValue}>{selectedImageParams.c6}</span>
                    </div>
                  )}
                </div>
                {selectedImageParams.original_creator && (
                  <div className={styles.originalCreator}>
                    <strong>원작자:</strong> {selectedImageParams.original_creator.username || selectedImageParams.original_creator}
                  </div>
                )}
                <button 
                  onClick={() => setSelectedImageParams(null)}
                  className={styles.closeParamsBtn}
                >
                  닫기
                </button>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default PostDetail;