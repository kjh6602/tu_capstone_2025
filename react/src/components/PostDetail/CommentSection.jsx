import React from 'react';

const CommentSection = ({
  comments,
  newComment,
  setNewComment,
  currentUser,
  editingCommentId,
  editedCommentContent,
  setEditedCommentContent,
  handleAddComment,
  handleEditComment,
  handleUpdateComment,
  handleDeleteComment
}) => {
  return (
    <div className="comments-section">
      <h3>댓글 ({comments.length})</h3>
      
      {/* 새 댓글 입력 */}
      {currentUser && (
        <div className="add-comment">
          <textarea
            value={newComment}
            onChange={(e) => setNewComment(e.target.value)}
            placeholder="댓글을 입력하세요..."
            className="comment-input"
          />
          <button onClick={handleAddComment} className="add-comment-btn">
            댓글 추가
          </button>
        </div>
      )}

      {/* 댓글 목록 */}
      <div className="comments-list">
        {comments.map((comment) => (
          <div key={comment.id} className="comment-item">
            <div className="comment-header">
              <span className="comment-author">{comment.author?.username}</span>
              <span className="comment-date">
                {new Date(comment.created_at).toLocaleDateString()}
              </span>
              {currentUser?.id === comment.author?.id && (
                <div className="comment-actions">
                  <button
                    onClick={() => handleEditComment(comment.id, comment.content)}
                    className="edit-comment-btn"
                  >
                    수정
                  </button>
                  <button
                    onClick={() => handleDeleteComment(comment.id)}
                    className="delete-comment-btn"
                  >
                    삭제
                  </button>
                </div>
              )}
            </div>

            {editingCommentId === comment.id ? (
              <div className="edit-comment">
                <textarea
                  value={editedCommentContent}
                  onChange={(e) => setEditedCommentContent(e.target.value)}
                  className="edit-comment-input"
                />
                <div className="edit-comment-actions">
                  <button
                    onClick={() => handleUpdateComment(comment.id)}
                    className="save-comment-btn"
                  >
                    저장
                  </button>
                  <button
                    onClick={() => {
                      setEditingCommentId(null);
                      setEditedCommentContent("");
                    }}
                    className="cancel-comment-btn"
                  >
                    취소
                  </button>
                </div>
              </div>
            ) : (
              <div className="comment-content">
                <p>{comment.content}</p>
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
};

export default CommentSection; 