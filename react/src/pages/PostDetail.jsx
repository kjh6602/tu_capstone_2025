import React from 'react';
import { usePostDetail } from '../hooks/usePostDetail';
import PostContent from '../components/PostDetail/PostContent';
import ImageGallery from '../components/PostDetail/ImageGallery';
import CommentSection from '../components/PostDetail/CommentSection';
import SaveModal from '../components/PostDetail/SaveModal';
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
    showImageParams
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
            handleChange={handleChange}
            handleFileChange={handleFileChange}
            handleEdit={handleEdit}
            handleCancelEdit={handleCancelEdit}
            handleUpdate={handleUpdate}
            handleDelete={handleDelete}
            handleLike={handleLike}
          />

          <ImageGallery
            post={post}
            showImageParams={showImageParams}
            setShowSaveModal={setShowSaveModal}
            setShowSaveImageModal={setShowSaveImageModal}
            selectedImageParams={selectedImageParams}
            setSelectedImageParams={setSelectedImageParams}
          />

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
        </div>
      )}
    </div>
  );
};

export default PostDetail;