// src/pages/MyPage.jsx
import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import axiosInstance from '../components/axiosInstance';
import dayjs from 'dayjs';
import relativeTime from 'dayjs/plugin/relativeTime';

dayjs.extend(relativeTime);

// CSS 애니메이션을 위한 스타일 추가
const spinKeyframes = `
  @keyframes spin {
    0% { transform: rotate(0deg); }
    100% { transform: rotate(360deg); }
  }
`;

// 스타일을 head에 추가
if (typeof document !== 'undefined') {
  const style = document.createElement('style');
  style.textContent = spinKeyframes;
  document.head.appendChild(style);
}

export default function MyPage() {
  const navigate = useNavigate();
  const [user, setUser] = useState(null);
  const [activeTab, setActiveTab] = useState('posts');
  const [posts, setPosts] = useState([]);
  const [likes, setLikes] = useState([]);
  const [collections, setCollections] = useState([]);
  const [clothingCollections, setClothingCollections] = useState([]);
  const [error, setError] = useState(null);
  const [uploading, setUploading] = useState(false);
  const [selectedImageParams, setSelectedImageParams] = useState(null);

  useEffect(() => {
    async function loadAll() {
      const results = await Promise.allSettled([
        axiosInstance.get('/accounts/me/'),
        axiosInstance.get('/blog/api/my-posts/'),
        axiosInstance.get('/blog/api/my-likes/'),
        axiosInstance.get('/palette/api/collection/'),
        axiosInstance.get('/generator/my-clothing-collections/'),
      ]);

      const [u, p, l, c, cc] = results;

      if (u.status === 'fulfilled') setUser(u.value.data);
      else console.error('프로필 로드 실패:', u.reason);

      if (p.status === 'fulfilled') setPosts(p.value.data);
      else console.error('내 글 로드 실패:', p.reason);

      if (l.status === 'fulfilled') setLikes(l.value.data);
      else console.error('좋아요 글 로드 실패:', l.reason);

      if (c.status === 'fulfilled') setCollections(c.value.data);
      else console.error('컬렉션 로드 실패:', c.reason);

      if (cc.status === 'fulfilled') setClothingCollections(cc.value.data);
      else console.error('의상 컬렉션 로드 실패:', cc.reason);
    }

    loadAll().catch(err => {
      console.error('전체 로딩 오류:', err);
      setError('데이터를 불러오는 중 치명적 오류가 발생했습니다.');
    });
  }, []);

  const handleAvatarUpload = async (event) => {
    const file = event.target.files[0];
    if (!file) return;

    // 파일 크기 체크 (5MB 제한)
    if (file.size > 5 * 1024 * 1024) {
      alert('파일 크기는 5MB 이하여야 합니다.');
      return;
    }

    // 이미지 파일 타입 체크
    if (!file.type.startsWith('image/')) {
      alert('이미지 파일만 업로드 가능합니다.');
      return;
    }

    setUploading(true);
    
    try {
      const formData = new FormData();
      formData.append('avatar', file);

      const response = await axiosInstance.patch('/accounts/me/', formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      });

      // 사용자 정보 업데이트
      setUser(response.data);
      
    } catch (error) {
      console.error('프로필 사진 업로드 실패:', error);
      alert('프로필 사진 업로드에 실패했습니다.');
    } finally {
      setUploading(false);
    }
  };



  const showImageParams = (image) => {
    setSelectedImageParams(image);
  };

  if (!user) {
    return <div style={styles.container}>로딩 중…</div>;
  }

  return (
    <div style={{ ...styles.container, paddingTop: '60px' }}>
      {/* 프로필 헤더 */}
      <div style={styles.profileHeader}>
        <div style={styles.avatarContainer}>
          <img
            src={user.avatar_url || 'data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iODAiIGhlaWdodD0iODAiIHZpZXdCb3g9IjAgMCA4MCA4MCIgZmlsbD0ibm9uZSIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj4KPGNpcmNsZSBjeD0iNDAiIGN5PSI0MCIgcj0iNDAiIGZpbGw9IiNFNUU3RUIiLz4KPGNpcmNsZSBjeD0iNDAiIGN5PSIzMiIgcj0iMTIiIGZpbGw9IiM5Q0E0QUYiLz4KPHBhdGggZD0iTTEyIDY4QzEyIDU3IDI2IDUwIDQwIDUwUzY4IDU3IDY4IDY4VjcySDEyVjY4WiIgZmlsbD0iIzlDQTRBRiIvPgo8L3N2Zz4K'}
            alt="avatar"
            style={styles.avatar}
            onError={(e) => {
              e.target.src = 'data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iODAiIGhlaWdodD0iODAiIHZpZXdCb3g9IjAgMCA4MCA4MCIgZmlsbD0ibm9uZSIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj4KPGNpcmNsZSBjeD0iNDAiIGN5PSI0MCIgcj0iNDAiIGZpbGw9IiNFNUU3RUIiLz4KPGNpcmNsZSBjeD0iNDAiIGN5PSIzMiIgcj0iMTIiIGZpbGw9IiM5Q0E0QUYiLz4KPHBhdGggZD0iTTEyIDY4QzEyIDU3IDI2IDUwIDQwIDUwUzY4IDU3IDY4IDY4VjcySDEyVjY4WiIgZmlsbD0iIzlDQTRBRiIvPgo8L3N2Zz4K';
            }}
            onClick={() => document.getElementById('avatar-upload').click()}
            onMouseEnter={(e) => {
              e.target.style.opacity = '0.8';
            }}
            onMouseLeave={(e) => {
              e.target.style.opacity = '1';
            }}
          />
          {uploading && (
            <div style={styles.uploadingOverlay}>
              <div style={styles.spinner}></div>
            </div>
          )}
          <div 
            style={styles.cameraIcon} 
            onClick={() => document.getElementById('avatar-upload').click()}
            onMouseEnter={(e) => {
              e.target.style.transform = 'scale(1.1)';
              e.target.style.backgroundColor = '#0056b3';
            }}
            onMouseLeave={(e) => {
              e.target.style.transform = 'scale(1)';
              e.target.style.backgroundColor = '#007BFF';
            }}
          >
            📷
          </div>
          <input
            id="avatar-upload"
            type="file"
            accept="image/*"
            style={{ display: 'none' }}
            onChange={handleAvatarUpload}
            disabled={uploading}
          />
        </div>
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
        {['posts', 'likes', 'collections', 'clothing'].map(tab => (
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
            {tab === 'collections' && '팔레트 컬렉션'}
            {tab === 'clothing' && '의상 컬렉션'}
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

        {activeTab === 'clothing' && (
          clothingCollections.length ? (
            <div style={styles.clothingGrid}>
              {clothingCollections.map(collection => (
                <div key={collection.id} style={styles.clothingCollectionCard}>
                  <h4 style={styles.collectionTitle}>{collection.name}</h4>
                  <div style={styles.collectionMeta}>
                    <span>{collection.items.length}개 이미지</span>
                    <span>{dayjs(collection.created_at).fromNow()}</span>
                  </div>
                  <div style={styles.imagePreview}>
                    {collection.items.slice(0, 4).map(item => (
                      <div key={item.id} style={styles.imageContainer}>
                        <img
                          src={item.image.image_url || '/default-image.png'}
                          alt={`Preview ${item.id}`}
                          style={styles.previewImage}
                          onError={(e) => {
                            e.target.src = '/default-image.png';
                            e.target.style.backgroundColor = '#f0f0f0';
                          }}
                          onClick={() => showImageParams(item.image)}
                        />
                        {item.image.original_creator && (
                          <div style={styles.creatorBadge}>
                            원작자: {item.image.original_creator}
                          </div>
                        )}
                      </div>
                    ))}
                    {collection.items.length > 4 && (
                      <div style={styles.moreImages}>
                        +{collection.items.length - 4}
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div>
          ) : <p>생성한 의상 컬렉션이 없습니다.</p>
        )}



      </section>

      {/* 이미지 파라미터 모달 */}
      {selectedImageParams && (
        <div style={styles.modal} onClick={() => setSelectedImageParams(null)}>
          <div style={styles.modalContent} onClick={(e) => e.stopPropagation()}>
            <h3>생성 파라미터 값</h3>
            <div style={styles.paramGrid}>
              <div><strong>Seed1:</strong> {selectedImageParams.seed1}</div>
              <div><strong>Seed2:</strong> {selectedImageParams.seed2}</div>
              <div><strong>Content (구조):</strong> {selectedImageParams.content}</div>
              <div><strong>Style (스타일):</strong> {selectedImageParams.style}</div>
              {/* 웹에 공개된 C 파라미터들만 표시 */}
              {selectedImageParams.c0 !== undefined && (
                <div><strong>C0 (소매&사이즈):</strong> {selectedImageParams.c0}</div>
              )}
              {selectedImageParams.c1 !== undefined && (
                <div><strong>C1 (드레스↔재킷):</strong> {selectedImageParams.c1}</div>
              )}
              {selectedImageParams.c6 !== undefined && (
                <div><strong>C6 (목선높이):</strong> {selectedImageParams.c6}</div>
              )}
            </div>
            {selectedImageParams.original_creator && (
              <div style={styles.originalCreator}>
                <strong>원작자:</strong> {selectedImageParams.original_creator}
              </div>
            )}
            <button 
              onClick={() => setSelectedImageParams(null)}
              style={styles.closeButton}
            >
              닫기
            </button>
          </div>
        </div>
      )}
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
  avatarContainer: {
    position: 'relative',
    display: 'inline-block'
  },
  avatar: {
    width: '80px',
    height: '80px',
    borderRadius: '50%',
    objectFit: 'cover',
    cursor: 'pointer',
    transition: 'opacity 0.3s ease',
    border: '3px solid #fff',
    boxShadow: '0 2px 8px rgba(0,0,0,0.1)'
  },
  cameraIcon: {
    position: 'absolute',
    bottom: '0',
    right: '0',
    width: '24px',
    height: '24px',
    backgroundColor: '#007BFF',
    borderRadius: '50%',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    cursor: 'pointer',
    fontSize: '12px',
    boxShadow: '0 2px 4px rgba(0,0,0,0.2)',
    transition: 'transform 0.2s ease, background-color 0.2s ease'
  },
  uploadingOverlay: {
    position: 'absolute',
    top: '0',
    left: '0',
    width: '80px',
    height: '80px',
    borderRadius: '50%',
    backgroundColor: 'rgba(0,0,0,0.5)',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center'
  },
  spinner: {
    width: '20px',
    height: '20px',
    border: '2px solid #fff',
    borderTop: '2px solid transparent',
    borderRadius: '50%',
    animation: 'spin 1s linear infinite'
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
  },
  clothingGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))',
    gap: '20px',
    marginTop: '1rem'
  },
  clothingCollectionCard: {
    border: '1px solid #ddd',
    borderRadius: '12px',
    padding: '16px',
    backgroundColor: '#fff',
    boxShadow: '0 2px 8px rgba(0,0,0,0.1)',
    transition: 'transform 0.2s, box-shadow 0.2s',
    cursor: 'pointer'
  },
  collectionTitle: {
    margin: '0 0 8px 0',
    fontSize: '18px',
    fontWeight: 'bold',
    color: '#333'
  },
  collectionMeta: {
    display: 'flex',
    justifyContent: 'space-between',
    fontSize: '14px',
    color: '#666',
    marginBottom: '12px'
  },
  imagePreview: {
    display: 'grid',
    gridTemplateColumns: 'repeat(2, 1fr)',
    gap: '8px',
    height: '200px'
  },
  previewImage: {
    width: '100%',
    height: 'auto',
    objectFit: 'contain',
    borderRadius: '6px',
    border: '1px solid #e0e0e0',
    maxHeight: '200px',
  },
  moreImages: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#f5f5f5',
    borderRadius: '6px',
    border: '1px solid #e0e0e0',
    fontSize: '14px',
    color: '#666',
    fontWeight: 'bold'
  },
  imageContainer: {
    position: 'relative'
  },
  creatorBadge: {
    position: 'absolute',
    bottom: '2px',
    left: '2px',
    backgroundColor: 'rgba(0,0,0,0.7)',
    color: 'white',
    fontSize: '10px',
    padding: '2px 4px',
    borderRadius: '3px'
  },

  modal: {
    position: 'fixed',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(0,0,0,0.5)',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 1000
  },
  modalContent: {
    backgroundColor: 'white',
    padding: '24px',
    borderRadius: '12px',
    maxWidth: '500px',
    maxHeight: '80vh',
    overflowY: 'auto',
    margin: '20px'
  },
  paramGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(2, 1fr)',
    gap: '8px',
    marginBottom: '16px'
  },
  sliderValues: {
    marginBottom: '16px'
  },
  originalCreator: {
    backgroundColor: '#f0f8ff',
    padding: '8px',
    borderRadius: '4px',
    marginBottom: '16px'
  },
  closeButton: {
    width: '100%',
    padding: '8px 16px',
    backgroundColor: '#007BFF',
    color: 'white',
    border: 'none',
    borderRadius: '4px',
    cursor: 'pointer'
  }
};
