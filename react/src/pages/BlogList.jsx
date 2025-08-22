import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import axiosInstance from '../components/axiosInstance';
import '../styles/BlogList.css';
import { getImageUrl, handleImageError } from '../utils/imageUtils';

const BlogList = () => {
  const [posts, setPosts] = useState([]);
  const [newPost, setNewPost] = useState({ title: "", content: "", images: [], attached_image_ids: [] });
  const [showForm, setShowForm] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [collections, setCollections] = useState([]);
  const [selectedCollection, setSelectedCollection] = useState('');
  const [collectionLoading, setCollectionLoading] = useState(false);
  const [collectionImages, setCollectionImages] = useState([]);
  const [selectedImages, setSelectedImages] = useState([]);
  const navigate = useNavigate();

  useEffect(() => {
    axiosInstance
      .get("/blog/api/posts/")
      .then((res) => setPosts(res.data))
      .catch(() => setError("게시글을 불러오는 데 실패했습니다."))
      .finally(() => setLoading(false));
  }, []);

  // 컬렉션 로드
  const loadCollections = async () => {
    if (collectionLoading) return;
    setCollectionLoading(true);
    try {
      const res = await axiosInstance.get('/generator/collections/');
      setCollections(res.data);
    } catch (err) {
      console.error('컬렉션 로드 실패:', err);
    } finally {
      setCollectionLoading(false);
    }
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setNewPost((prev) => ({ ...prev, [name]: value }));
  };

  const handleFileChange = (e) => {
    setNewPost((prev) => ({ ...prev, images: Array.from(e.target.files) }));
  };

  const handleCollectionSelect = (collectionId) => {
    setSelectedCollection(collectionId);
    setSelectedImages([]); // 컬렉션 변경 시 선택된 이미지 초기화
    setNewPost(prev => ({ ...prev, attached_image_ids: [] }));
    
    if (collectionId) {
      const selectedCollectionData = collections.find(c => c.id === parseInt(collectionId));
      if (selectedCollectionData) {
        setCollectionImages(selectedCollectionData.items.map(item => item.image));
      }
    } else {
      setCollectionImages([]);
    }
  };

  const handleImageSelect = (imageId) => {
    setSelectedImages(prev => {
      const newSelected = prev.includes(imageId) 
        ? prev.filter(id => id !== imageId)
        : [...prev, imageId];
      setNewPost(prevPost => ({ ...prevPost, attached_image_ids: newSelected }));
      return newSelected;
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    // AI 이미지만 있는 경우 PostCreateSerializer 사용
    if (newPost.attached_image_ids.length > 0 && newPost.images.length === 0) {
      const postData = {
        title: newPost.title,
        content: newPost.content,
        attached_image_ids: newPost.attached_image_ids
      };
      
      try {
        const res = await axiosInstance.post("/blog/api/posts/", postData);
        setPosts([res.data, ...posts]);
        setNewPost({ title: "", content: "", images: [], attached_image_ids: [] });
        setSelectedCollection('');
        setSelectedImages([]);
        setCollectionImages([]);
        setShowForm(false);
      } catch {
        setError("게시글을 작성하는 데 실패했습니다.");
      }
    } else {
      // 기존 파일 업로드 방식 (FormData 사용)
      const formData = new FormData();
      formData.append("title", newPost.title);
      formData.append("content", newPost.content);
      newPost.images.forEach((image) => formData.append("images", image));

      try {
        const res = await axiosInstance.post("/blog/api/posts/", formData, {
          headers: { "Content-Type": "multipart/form-data" },
        });
        setPosts([res.data, ...posts]);
        setNewPost({ title: "", content: "", images: [], attached_image_ids: [] });
        setSelectedCollection('');
        setSelectedImages([]);
        setCollectionImages([]);
        setShowForm(false);
      } catch {
        setError("게시글을 작성하는 데 실패했습니다.");
      }
    }
  };

  return (
    <div className="blog-container">
      <button className="create-btn" onClick={() => {
        setShowForm(!showForm);
        if (!showForm) loadCollections();
      }}>
        {showForm ? "취소" : "새 글 작성하기"}
      </button>

      {showForm && (
        <form className="post-form" onSubmit={handleSubmit}>
          <input type="text" name="title" value={newPost.title} onChange={handleChange} placeholder="제목" required className="styled-input"/>
          <textarea name="content" value={newPost.content} onChange={handleChange} placeholder="내용" required className="styled-textarea"/>
          
          {/* 기존 파일 업로드 */}
          <div style={{ marginBottom: '15px' }}>
            <label style={{ display: 'block', marginBottom: '5px', fontWeight: 'bold' }}>📷 파일 업로드</label>
            <input type="file" name="images" onChange={handleFileChange} accept="image/*" multiple className="styled-file"/>
          </div>

          {/* 컬렉션 선택 */}
          <div style={{ marginBottom: '15px' }}>
            <label style={{ display: 'block', marginBottom: '8px', fontWeight: 'bold' }}>
              🎨 컬렉션 선택
            </label>
            
            {collectionLoading ? (
              <div style={{ padding: '20px', textAlign: 'center', color: '#666' }}>
                컬렉션을 불러오는 중...
              </div>
            ) : (
              <select 
                value={selectedCollection}
                onChange={(e) => handleCollectionSelect(e.target.value)}
                style={{
                  width: '100%',
                  padding: '10px',
                  border: '1px solid #ddd',
                  borderRadius: '8px',
                  fontSize: '14px',
                  backgroundColor: 'white'
                }}
              >
                <option value="">컬렉션을 선택하세요</option>
                {collections.map(collection => (
                  <option key={collection.id} value={collection.id}>
                    {collection.name} ({collection.items.length}개 이미지)
                  </option>
                ))}
              </select>
            )}
            
            {selectedCollection && collectionImages.length > 0 && (
              <div style={{ marginTop: '15px' }}>
                <div style={{
                  marginBottom: '10px',
                  fontSize: '14px',
                  fontWeight: 'bold',
                  color: '#333'
                }}>
                  이미지 선택 ({selectedImages.length}개 선택됨)
                </div>
                <div style={{ 
                  display: 'grid', 
                  gridTemplateColumns: 'repeat(auto-fill, minmax(120px, 1fr))', 
                  gap: '10px',
                  maxHeight: '200px',
                  overflowY: 'auto',
                  border: '1px solid #ddd',
                  borderRadius: '8px',
                  padding: '10px',
                  backgroundColor: '#f9f9f9'
                }}>
                  {collectionImages.map(image => (
                    <div
                      key={image.id}
                      onClick={() => handleImageSelect(image.id)}
                      style={{
                        cursor: 'pointer',
                        border: selectedImages.includes(image.id) ? '2px solid #007bff' : '1px solid #ddd',
                        borderRadius: '6px',
                        overflow: 'hidden',
                        transition: 'all 0.2s',
                        backgroundColor: selectedImages.includes(image.id) ? '#e7f3ff' : 'white',
                        position: 'relative'
                      }}
                    >
                      <img
                        src={image.image.startsWith('http') ? image.image : `http://localhost:8000${image.image}`}
                        alt={`Collection Image ${image.id}`}
                        style={{
                          width: '100%',
                          height: '100px',
                          objectFit: 'cover'
                        }}
                      />
                      {selectedImages.includes(image.id) && (
                        <div style={{
                          position: 'absolute',
                          top: '3px',
                          right: '3px',
                          backgroundColor: '#007bff',
                          color: 'white',
                          borderRadius: '50%',
                          width: '16px',
                          height: '16px',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          fontSize: '10px'
                        }}>
                          ✓
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
          
          <button type="submit" className="submit-btn">작성</button>
        </form>
      )}

      <div className="post-list">
        {loading ? (
          <p>게시글을 불러오는 중...</p>
        ) : error ? (
          <p>{error}</p>
        ) : posts.length > 0 ? (
          posts.map((post) => (
            <div key={post.id} className="post-card" onClick={() => navigate(`/post/${post.id}`)}>
              <h2>{post.title}</h2>
              <p className="post-meta">
                {post.author?.username || "알 수 없음"}   |   {new Date(post.created_at).toLocaleDateString()}
                <span> ❤️ {post.likes_count}</span> 
              </p>

              {/* 기존 업로드된 이미지 표시 */}
              {post.images && post.images.length > 0 && (
                <img
                className="blog-image"
                src={getImageUrl(post.images[0].image_url)}
                onError={handleImageError}
                />
              )}
              
              {/* 첨부 이미지 표시 */}
              {post.attached_images && post.attached_images.length > 0 && (
                <div style={{ marginTop: '10px' }}>
                  <div style={{ 
                    display: 'grid', 
                    gridTemplateColumns: 'repeat(auto-fit, minmax(80px, 1fr))', 
                    gap: '5px',
                    maxWidth: '300px'
                  }}>
                    {post.attached_images.slice(0, 4).map((img, index) => (
                      <img
                        key={img.id}
                        src={getImageUrl(img.image_url)}
                        alt={`Attached ${index + 1}`}
                        onError={handleImageError}
                        style={{
                          width: '100%',
                          height: 'auto',
                          objectFit: 'contain',
                          borderRadius: '4px',
                          border: '1px solid #e0e0e0'
                        }}
                      />
                    ))}
                    {post.attached_images.length > 4 && (
                      <div style={{
                        width: '100%',
                        height: '80px',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        backgroundColor: '#f5f5f5',
                        borderRadius: '4px',
                        fontSize: '12px',
                        color: '#666'
                      }}>
                        +{post.attached_images.length - 4}
                      </div>
                    )}
                  </div>
                </div>
              )}
              <div className="truncate-multiline">
              
              
              <p>{post.content}</p>
            </div>
            </div>
          ))
        ) : (
          <p>게시글이 없습니다.</p>
        )}
      </div>
    </div>
  );
};

export default BlogList;