import React from 'react';
import FavoriteBorderIcon from '@mui/icons-material/FavoriteBorder';
import FavoriteIcon from '@mui/icons-material/Favorite';
import VisibilityIcon from '@mui/icons-material/Visibility';

const PostContent = ({
  post,
  isEditing,
  editPost,
  previewImage,
  fileName,
  isAuthor,
  likesCount,
  isLiked,
  viewCount,
  handleChange,
  handleFileChange,
  handleEdit,
  handleCancelEdit,
  handleUpdate,
  handleDelete,
  handleLike,
  styles
}) => {
  return (
    <>
      {isEditing ? (
        <div className={styles.editForm}>
          <input
            type="text"
            name="title"
            value={editPost.title}
            onChange={handleChange}
            className={styles.editInput}
          />
          <textarea
            name="content"
            value={editPost.content}
            onChange={handleChange}
            className={styles.editTextarea}
          />
          {previewImage && (
            <img src={previewImage} alt="Preview" className={styles.previewImage} />
          )}
          <label className={styles.editFileLabel}>
            이미지 선택
            <input
              type="file"
              name="images"
              onChange={handleFileChange}
              accept="image/*"
              multiple
              className={styles.editFile}
            />
          </label>
          {fileName && <p className={styles.selectedFileName}>{fileName}</p>}

          <div className={styles.btnContainer}>
            <button className={styles.saveBtn} onClick={handleUpdate}>저장</button>
            <button className={styles.cancelBtn} onClick={handleCancelEdit}>취소</button>
          </div>
        </div>
      ) : (
        <>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '20px' }}>
            <h1 className={styles.postTitle} style={{ margin: 0, border: 'none', paddingBottom: 0 }}>{post.title}</h1>
            {isAuthor && (
              <div style={{ display: 'flex', gap: '8px', marginLeft: '20px' }}>
                <button className={styles.editBtn} onClick={handleEdit}>수정</button>
                <button className={styles.deleteBtn} onClick={handleDelete}>삭제</button>
              </div>
            )}
          </div>
          
          <div className={styles.postMeta}>
            <div className={styles.postInfo}>
              <span className={styles.author}>{post.author?.nickname || post.author?.username}</span>
              <span className={styles.date}>
                {new Date(post.created_at).toLocaleDateString()}
              </span>
            </div>
            <div className={styles.likeSection}>
              <button
                onClick={handleLike}
                className={styles.likeButton}
              >
                {isLiked ? (
                  <FavoriteIcon style={{ color: '#dc3545', fontSize: '18px' }} />
                ) : (
                  <FavoriteBorderIcon style={{ color: '#6c757d', fontSize: '18px' }} />
                )}
              </button>
              <span className={styles.likeCount}>{likesCount}</span>
              <span className={styles.viewCount}>
                <VisibilityIcon style={{ fontSize: '16px', marginRight: '4px' }} />
                {viewCount}
              </span>
            </div>
          </div>

          <div className={styles.postContent}>
            <p>{post.content}</p>
          </div>
        </>
      )}
    </>
  );
};

export default PostContent; 