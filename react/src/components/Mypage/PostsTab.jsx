import React from 'react';
import dayjs from 'dayjs';
import styles from '../../styles/Mypage.module.css';

const PostsTab = ({ posts, handlePostClick }) => {
  return (
    <div className={styles.tabContent}>
      {posts.length === 0 ? (
        <p>작성한 글이 없습니다.</p>
      ) : (
        posts.map(post => (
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
  );
};

export default PostsTab; 