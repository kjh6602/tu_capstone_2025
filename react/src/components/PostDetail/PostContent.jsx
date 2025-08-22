import React from 'react';
import FavoriteBorderIcon from '@mui/icons-material/FavoriteBorder';
import FavoriteIcon from '@mui/icons-material/Favorite';

const PostContent = ({
  post,
  isEditing,
  editPost,
  previewImage,
  fileName,
  isAuthor,
  likesCount,
  isLiked,
  handleChange,
  handleFileChange,
  handleEdit,
  handleCancelEdit,
  handleUpdate,
  handleDelete,
  handleLike
}) => {
  return (
    <>
      {isEditing ? (
        <div className="edit-form">
          <input
            type="text"
            name="title"
            value={editPost.title}
            onChange={handleChange}
            className="edit-input"
          />
          <textarea
            name="content"
            value={editPost.content}
            onChange={handleChange}
            className="edit-textarea"
          />
          {previewImage && (
            <img src={previewImage} alt="Preview" className="preview-image" />
          )}
          <label className="edit-file-label">
            이미지 선택
            <input
              type="file"
              name="images"
              onChange={handleFileChange}
              accept="image/*"
              multiple
              className="edit-file"
            />
          </label>
          {fileName && <p className="selected-file-name">{fileName}</p>}

          <div className="btn-container">
            <button className="save-btn" onClick={handleUpdate}>저장</button>
            <button className="cancel-btn" onClick={handleCancelEdit}>취소</button>
          </div>
        </div>
      ) : (
        <>
          <div className="post-header">
            <h1 className="post-title">{post.title}</h1>
            <div className="post-meta">
              <div className="post-info">
                <span className="author">작성자: {post.author?.username}</span>
                <span className="date">
                  {new Date(post.created_at).toLocaleDateString()}
                </span>
              </div>
              <div className="like-section">
                <button
                  onClick={handleLike}
                  className="like-button"
                  style={{ background: 'none', border: 'none', cursor: 'pointer' }}
                >
                  {isLiked ? (
                    <FavoriteIcon style={{ color: '#e74c3c' }} />
                  ) : (
                    <FavoriteBorderIcon style={{ color: '#666' }} />
                  )}
                </button>
                <span className="like-count">{likesCount}</span>
              </div>
            </div>
            {isAuthor && (
              <div className="author-actions">
                <button className="edit-btn" onClick={handleEdit}>수정</button>
                <button className="delete-btn" onClick={handleDelete}>삭제</button>
              </div>
            )}
          </div>

          <div className="post-content">
            <p>{post.content}</p>
          </div>
        </>
      )}
    </>
  );
};

export default PostContent; 