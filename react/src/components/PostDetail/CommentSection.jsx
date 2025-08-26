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
  handleDeleteComment,
  styles
}) => {
  return (
    <div className={styles.commentsSection}>
      <h3 className={styles.sectionTitle}>
        댓글 ({comments.length})
      </h3>
      
      {/* 새 댓글 입력 */}
      {currentUser && (
        <div className={styles.addComment}>
          <textarea
            value={newComment}
            onChange={(e) => setNewComment(e.target.value)}
            placeholder="댓글을 입력하세요..."
            className={styles.commentInput}
          />
          <button onClick={handleAddComment} className={styles.addCommentBtn}>
            댓글 추가
          </button>
        </div>
      )}

      {/* 댓글 목록 */}
      <div className={styles.commentsList}>
        {comments.map((comment) => (
          <div key={comment.id} className={styles.commentItem}>
            <div className={styles.commentHeader}>
              <span className={styles.commentAuthor}>{comment.author?.nickname || comment.author?.username}</span>
              <span className={styles.commentDate}>
                {new Date(comment.created_at).toLocaleDateString()}
              </span>
              {currentUser?.id === comment.author?.id && (
                <div className={styles.commentActions}>
                  <button
                    onClick={() => handleEditComment(comment.id, comment.content)}
                    className={styles.editCommentBtn}
                  >
                    수정
                  </button>
                  <button
                    onClick={() => handleDeleteComment(comment.id)}
                    className={styles.deleteCommentBtn}
                  >
                    삭제
                  </button>
                </div>
              )}
            </div>

            {editingCommentId === comment.id ? (
              <div className={styles.editComment}>
                <textarea
                  value={editedCommentContent}
                  onChange={(e) => setEditedCommentContent(e.target.value)}
                  className={styles.editCommentInput}
                />
                <div className={styles.editCommentActions}>
                  <button
                    onClick={() => handleUpdateComment(comment.id)}
                    className={styles.saveCommentBtn}
                  >
                    저장
                  </button>
                  <button
                    onClick={() => {
                      setEditingCommentId(null);
                      setEditedCommentContent("");
                    }}
                    className={styles.cancelCommentBtn}
                  >
                    취소
                  </button>
                </div>
              </div>
            ) : (
              <div className={styles.commentContent}>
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