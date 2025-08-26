import React from 'react';
import dayjs from 'dayjs';
import styles from '../../styles/Mypage.module.css';
import { getImageUrl, handleImageError } from '../../utils/imageUtils';

const PostsTab = ({ posts, handlePostClick }) => {
  return (
    <div className={styles.tabContent}>
      {posts.length === 0 ? (
        <p style={{ 
          textAlign: 'center', 
          color: '#6c757d', 
          fontSize: '16px',
          marginTop: '40px'
        }}>
          작성한 글이 없습니다.
        </p>
      ) : (
        <div className={styles.postsGrid}>
          {posts.map(post => {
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
  );
};

export default PostsTab; 