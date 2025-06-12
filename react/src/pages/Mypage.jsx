// src/pages/MyPage.jsx
import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import axiosInstance from '../components/axiosInstance';
import dayjs from 'dayjs';
import relativeTime from 'dayjs/plugin/relativeTime';

dayjs.extend(relativeTime);

export default function MyPage() {
  const navigate = useNavigate();
  const [user, setUser] = useState(null);
  const [activeTab, setActiveTab] = useState('posts');
  const [posts, setPosts] = useState([]);
  const [likes, setLikes] = useState([]);
  const [collections, setCollections] = useState([]);
  const [error, setError] = useState(null);

  useEffect(() => {
    async function loadAll() {
      const results = await Promise.allSettled([
        axiosInstance.get('/accounts/me/'),
        axiosInstance.get('/blog/api/my-posts/'),
        axiosInstance.get('/blog/api/my-likes/'),
        axiosInstance.get('/palette/api/collection/'),
      ]);

      const [u, p, l, c] = results;

      if (u.status === 'fulfilled') setUser(u.value.data);
      else console.error('프로필 로드 실패:', u.reason);

      if (p.status === 'fulfilled') setPosts(p.value.data);
      else console.error('내 글 로드 실패:', p.reason);

      if (l.status === 'fulfilled') setLikes(l.value.data);
      else console.error('좋아요 글 로드 실패:', l.reason);

      if (c.status === 'fulfilled') setCollections(c.value.data);
      else console.error('컬렉션 로드 실패:', c.reason);
    }

    loadAll().catch(err => {
      console.error('전체 로딩 오류:', err);
      setError('데이터를 불러오는 중 치명적 오류가 발생했습니다.');
    });
  }, []);

  if (!user) {
    return <div style={styles.container}>로딩 중…</div>;
  }

  return (
    <div style={{ ...styles.container, paddingTop: '60px' }}>
      {/* 프로필 헤더 */}
      <div style={styles.profileHeader}>
        <img
          src={user.avatar || '/default-avatar.png'}
          alt="avatar"
          style={styles.avatar}
        />
        <div>
          <h2>{user.username}</h2>
          <button
            style={{
              ...styles.editProfileBtn,
              backgroundColor: '#007BFF',
              color: '#FFF'
            }}
            onClick={() => navigate('/profile/edit')}
          >
            프로필 편집
          </button>
        </div>
      </div>

      {/* 탭 네비 */}
      <nav style={styles.tabs}>
        {['posts', 'likes', 'collections'].map(tab => (
          <button
            key={tab}
            style={{
              ...styles.tabBtn,
              ...(activeTab === tab ? styles.tabActive : {})
            }}
            onClick={() => setActiveTab(tab)}
          >
            {tab === 'posts' && '작성한 글'}
            {tab === 'likes' && '좋아요 글'}
            {tab === 'collections' && '컬렉션'}
          </button>
        ))}
      </nav>

      {/* 탭 콘텐츠 */}
      <section style={styles.tabContent}>

        {activeTab === 'posts' && (
          posts.length ? (
            posts.map(p => (
              <article
                key={p.id}
                style={styles.card}
                onClick={() => navigate(`/post/${p.id}`)}
              >
                <h4>{p.title}</h4>
                <small>{dayjs(p.created_at).fromNow()}</small>
              </article>
            ))
          ) : <p>작성한 글이 없습니다.</p>
        )}

        {activeTab === 'likes' && (
          likes.length ? (
            likes.map(p => (
              <article
                key={p.id}
                style={styles.card}
                onClick={() => navigate(`/post/${p.id}`)}
              >
                <h4>{p.title}</h4>
                <small>좋아요: {p.like_count}</small>
              </article>
            ))
          ) : <p>좋아요한 글이 없습니다.</p>
        )}

        {activeTab === 'collections' && (
          collections.length ? (
            <div style={styles.paletteGrid}>
              {collections.map(c => (
                <div
                  key={c.collection_id}
                  style={styles.paletteCard}
                  onClick={() => navigate(`/palette/${c.palette_id}`)}
                >
                  {c.colors.map((hex, idx) => (
                    <div
                      key={idx}
                      style={{
                        width: '100%',
                        height: '50px',
                        backgroundColor: hex
                      }}
                    />
                  ))}
                </div>
              ))}
            </div>
          ) : <p>컬렉션한 팔레트가 없습니다.</p>
        )}

      </section>
    </div>
  );
}

const styles = {
  container: {
    padding: '2rem',
    maxWidth: '800px',
    margin: '0 auto'
  },
  profileHeader: {
    display: 'flex',
    alignItems: 'center',
    gap: '1rem',
    marginBottom: '2rem'
  },
  avatar: {
    width: '80px',
    height: '80px',
    borderRadius: '50%',
    objectFit: 'cover'
  },
  editProfileBtn: {
    padding: '0.5rem 1rem',
    background: '#4CAF50',
    color: '#fff',
    border: 'none',
    borderRadius: '4px',
    cursor: 'pointer'
  },
  tabs: {
    display: 'flex',
    gap: '1rem',
    marginBottom: '1rem'
  },
 tabBtn: {
    flex: 1,
    padding: '0.75rem',
    background: '#f2f2f2',
    borderTop: '1px solid #ddd',
    borderLeft: '1px solid #ddd',
    borderRight: '1px solid #ddd',
    borderBottom: '1px solid #ddd',
    borderRadius: '4px',
    cursor: 'pointer'
  },
  tabActive: {
    background: '#fff',
    borderTop: '1px solid #ddd',
    borderLeft: '1px solid #ddd',
    borderRight: '1px solid #ddd',
    borderBottom: '2px solid #4CAF50', // 강조된 밑줄만 더 두껍게
    fontWeight: 'bold'
  },
  tabContent: {
    minHeight: '200px'
  },
  card: {
    padding: '1rem',
    marginBottom: '1rem',
    border: '1px solid #ddd',
    borderRadius: '4px',
    background: '#fff',
    cursor: 'pointer'
  },
  paletteGrid: {
    display: 'flex',
    flexWrap: 'wrap',
    gap: '16px',
    justifyContent: 'flex-start'
  },
  paletteCard: {
    width: '187px',
    height: '187px',
    display: 'flex',
    flexDirection: 'column',
    borderRadius: '8px',
    overflow: 'hidden',
    boxShadow: '0 0 5px rgba(0,0,0,0.1)',
    cursor: 'pointer',
    transition: 'transform 0.2s'
  }
};
