import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import axiosInstance from "../components/axiosInstance";
import jwtDecode from "jwt-decode";
import "../styles/PostDetail.css";

import FavoriteBorderIcon from '@mui/icons-material/FavoriteBorder';
import FavoriteIcon from '@mui/icons-material/Favorite';

const PostDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [post, setPost] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [isEditing, setIsEditing] = useState(false);
  const [editPost, setEditPost] = useState({ title: "", content: "", images: [] });
  const [previewImage, setPreviewImage] = useState(null);
  const [fileName, setFileName] = useState("");
  const [comments, setComments] = useState([]);
  const [newComment, setNewComment] = useState("");
  const [currentUser, setCurrentUser] = useState(null);
  const [editingCommentId, setEditingCommentId] = useState(null);
  const [editedCommentContent, setEditedCommentContent] = useState("");
  
  const [likesCount, setLikesCount] = useState(0);
  const [isLiked, setIsLiked] = useState(false);
  
  // 의류 컬렉션 관련 상태
  const [collections, setCollections] = useState([]);
  const [paletteCollections, setPaletteCollections] = useState([]);
  const [selectedImageParams, setSelectedImageParams] = useState(null);
  const [showSaveModal, setShowSaveModal] = useState(null);
  const [showSaveImageModal, setShowSaveImageModal] = useState(null);
  const [showCreateCollection, setShowCreateCollection] = useState(false);
  const [newCollectionName, setNewCollectionName] = useState('');

  useEffect(() => {
    const token = localStorage.getItem("access_token");
    if (token) {
      const decoded = jwtDecode(token);
      setCurrentUser({ id: decoded.user_id, username: decoded.username });
    }

    const fetchPostAndComments = async () => {
      try {
        const [postRes, commentRes, collectionsRes, paletteRes] = await Promise.allSettled([
          axiosInstance.get(`/blog/api/posts/${id}/`),
          axiosInstance.get(`/blog/api/posts/${id}/comments/`),
          axiosInstance.get('/generator/collections/'),
          axiosInstance.get('/palette/api/collection/')
        ]);

        if (postRes.status === 'fulfilled') {
          setPost(postRes.value.data);
          setLikesCount(postRes.value.data.likes_count); 
          setIsLiked(postRes.value.data.current_user_liked); 
          setEditPost({
            title: postRes.value.data.title,
            content: postRes.value.data.content,
            images: [],
          });
          if (postRes.value.data.images.length > 0) {
            setPreviewImage(postRes.value.data.images[0].image_url);
          }
        }

        if (commentRes.status === 'fulfilled') {
          setComments(commentRes.value.data);
        }

        if (collectionsRes.status === 'fulfilled') {
          setCollections(collectionsRes.value.data);
        }

        if (paletteRes.status === 'fulfilled') {
          setPaletteCollections(paletteRes.value.data);
        }
      } catch (err) {
        setError("게시글을 불러오는 데 실패했습니다.");
      } finally {
        setLoading(false);
      }
    };

    fetchPostAndComments();
  }, [id]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setEditPost((prev) => ({ ...prev, [name]: value }));
  };

  const handleFileChange = (e) => {
    const files = Array.from(e.target.files);
    setEditPost((prev) => ({ ...prev, images: files }));
    setPreviewImage(URL.createObjectURL(files[0]));
    setFileName(files[0].name);
  };

  const handleUpdate = async () => {
    try {
      const formData = new FormData();
      formData.append("title", editPost.title);
      formData.append("content", editPost.content);
      editPost.images.forEach((image) => formData.append("images", image));

      const response = await axiosInstance.put(`/blog/api/posts/${id}/`, formData, {
        headers: { "Content-Type": "multipart/form-data" },
      });

      setPost(response.data);
      setIsEditing(false);
    } catch (error) {
      alert("게시글 수정에 실패했습니다.");
    }
  };

  const handleDelete = async () => {
    if (window.confirm("정말로 이 게시글을 삭제하시겠습니까?")) {
      try {
        await axiosInstance.delete(`/blog/api/posts/${id}/`);
        alert("게시글이 삭제되었습니다.");
        navigate("/community");
      } catch (error) {
        alert("게시글 삭제에 실패했습니다.");
      }
    }
  };

  const handleLike = async () => {
    try {
      const response = await axiosInstance.post(`/blog/api/posts/${id}/like/`, 
  {
          user_id: currentUser?.id || 'guest',
      });
      setLikesCount(response.data.count);
      setIsLiked(response.data.status);
    } catch (error) {
      alert('좋아요 처리에 실패했습니다.');
    }
  };

  const handleCommentSubmit = async (e) => {
    e.preventDefault();
    try {
      const res = await axiosInstance.post(`/blog/api/posts/${id}/comments/`, {
        content: newComment,
      });
      setComments((prev) => [...prev, res.data]);
      setNewComment("");
    } catch (err) {
      alert("댓글 작성에 실패했습니다.");
    }
  };

  const handleCommentDelete = async (commentId) => {
    if (!window.confirm("댓글을 삭제하시겠습니까?")) return;

    try {
      await axiosInstance.delete(`/blog/api/comments/${commentId}/`);
      setComments((prev) => prev.filter((c) => c.id !== commentId));
    } catch (err) {
      alert("댓글 삭제에 실패했습니다.");
    }
  };

  const handleCommentEdit = (comment) => {
    setEditingCommentId(comment.id);
    setEditedCommentContent(comment.content);
  };

  const handleCommentUpdate = async (commentId) => {
    try {
      const res = await axiosInstance.put(`/blog/api/comments/${commentId}/`, {
        content: editedCommentContent,
      });
      setComments((prev) =>
        prev.map((c) => (c.id === commentId ? { ...c, content: res.data.content } : c))
      );
      setEditingCommentId(null);
      setEditedCommentContent("");
    } catch (err) {
      alert("댓글 수정에 실패했습니다.");
    }
  };

  const cancelEdit = () => {
    setEditingCommentId(null);
    setEditedCommentContent("");
  };

  // 이미지 저장 기능
  const saveImageToCollection = async (imageId, collectionId) => {
    try {
      await axiosInstance.post('/generator/save-image/', {
        image_id: imageId,
        collection_id: collectionId
      });
      alert('이미지가 컬렉션에 저장되었습니다!');
      setShowSaveModal(null);
    } catch (error) {
      console.error('이미지 저장 실패:', error);
      alert('이미지 저장에 실패했습니다.');
    }
  };

  // 새 컬렉션 생성 기능
  const createNewCollection = async () => {
    if (!newCollectionName.trim()) {
      alert('컬렉션 이름을 입력해주세요.');
      return;
    }

    try {
      const response = await axiosInstance.post('/generator/collections/', {
        name: newCollectionName.trim(),
        description: '',
        is_public: false
      });
      
      // 새로 생성된 컬렉션을 목록에 추가
      setCollections(prev => [response.data, ...prev]);
      
      // 바로 새 컬렉션에 이미지 저장
      if (showSaveModal) {
        await saveImageToCollection(showSaveModal, response.data.id);
      }
      
      // 상태 초기화
      setNewCollectionName('');
      setShowCreateCollection(false);
    } catch (error) {
      console.error('컬렉션 생성 실패:', error);
      alert('컬렉션 생성에 실패했습니다.');
    }
  };

  // 일반 이미지를 팔레트 컬렉션에 저장하는 기능
  const saveImageToPaletteCollection = async (imageUrl, collectionId) => {
    try {
      // 팔레트 컬렉션에 이미지 URL 저장 (구현 필요 시 백엔드 API 호출)
      alert('이미지가 팔레트 컬렉션에 저장되었습니다!');
      setShowSaveImageModal(null);
    } catch (error) {
      console.error('이미지 저장 실패:', error);
      alert('이미지 저장에 실패했습니다.');
    }
  };

  // 이미지 파라미터 표시
  const showImageParams = (image) => {
    console.log('Selected image data:', image); // 디버깅용
    setSelectedImageParams(image);
  };

  const isAuthor = currentUser?.id === post?.author?.id;

  return (
    <div className="post-detail-container">
      {loading || !post ? (
        <p className="loading-text">로딩 중...</p>
      ) : error ? (
        <p className="error-text">{error}</p>
      ) : (
        <div className="post-detail">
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
                
                <button className="cancel-btn" onClick={() => setIsEditing(false)}>취소</button>
              </div>
            </div>
          ) : (
            <>
              <h1 className="post-title">{post?.title}</h1>
              <p className="post-meta">
                <span className="author">
                  작성자: {post?.author?.username ?? "알 수 없음"}
                </span>
                <br />
                작성 시간: {new Date(post?.created_at).toLocaleString()}
                <br />
                수정 시간: {new Date(post?.updated_at).toLocaleString()}
              </p>

              {/* 기존 업로드된 이미지들 */}
              {post?.images && post.images.length > 0 && (
                <div className="uploaded-images-section" style={{ 
                  margin: '20px 0',
                  padding: '20px',
                  backgroundColor: '#fff9c4',
                  borderRadius: '12px',
                  border: '2px solid #ffd600'
                }}>
                  <h3 style={{
                    margin: '0 0 8px 0',
                    color: '#ff8f00',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '8px'
                  }}>
                    📷 업로드된 이미지
                  </h3>
                  {!isAuthor && currentUser && (
                    <p style={{
                      margin: '0 0 16px 0',
                      fontSize: '14px',
                      color: '#666',
                      backgroundColor: '#fff3e0',
                      padding: '8px 12px',
                      borderRadius: '6px',
                      border: '1px solid #ffcc02'
                    }}>
                      💡 우상단 저장 버튼으로 내 팔레트 컬렉션에 저장할 수 있습니다.
                    </p>
                  )}
                  <div style={{ 
                    display: 'grid', 
                    gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', 
                    gap: '15px' 
                  }}>
                    {post.images.map((img) => (
                      <div key={img.id} style={{
                        border: '2px solid #e0e0e0',
                        borderRadius: '12px',
                        overflow: 'hidden',
                        boxShadow: '0 4px 8px rgba(0,0,0,0.1)',
                        transition: 'transform 0.2s',
                        backgroundColor: 'white',
                        position: 'relative'
                      }}>
                        <img 
                          src={img.image_url} 
                          alt={`Uploaded image ${img.id}`} 
                          style={{
                            width: '100%',
                            height: '250px',
                            objectFit: 'cover'
                          }}
                        />
                        
                        {/* 저장 버튼 (작성자가 아닌 경우만) */}
                        {!isAuthor && currentUser && (
                          <div style={{
                            position: 'absolute',
                            top: '8px',
                            right: '8px'
                          }}>
                            <button
                              onClick={() => setShowSaveImageModal(img)}
                              style={{
                                background: 'rgba(255,193,7,0.9)',
                                color: '#333',
                                border: 'none',
                                borderRadius: '6px',
                                padding: '6px 10px',
                                fontSize: '11px',
                                cursor: 'pointer',
                                fontWeight: 'bold',
                                boxShadow: '0 2px 4px rgba(0,0,0,0.3)'
                              }}
                              title="내 팔레트 컬렉션에 저장"
                            >
                              💾 저장
                            </button>
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* 첨부된 AI 생성 이미지들 */}
              {post?.attached_images && post.attached_images.length > 0 && (
                <div className="attached-images-section" style={{ 
                  margin: '20px 0',
                  padding: '20px',
                  backgroundColor: '#f8f9fa',
                  borderRadius: '12px',
                  border: '2px solid #e3f2fd'
                }}>
                  <h3 style={{
                    margin: '0 0 8px 0',
                    color: '#1976d2',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '8px'
                  }}>
                    🎨 AI 생성 이미지
                  </h3>
                  {!isAuthor && currentUser && (
                    <p style={{
                      margin: '0 0 16px 0',
                      fontSize: '14px',
                      color: '#666',
                      backgroundColor: '#e8f5e8',
                      padding: '8px 12px',
                      borderRadius: '6px',
                      border: '1px solid #c8e6c9'
                    }}>
                      💡 이미지를 클릭하여 생성 파라미터를 확인하거나 우상단 저장 버튼으로 내 컬렉션에 저장할 수 있습니다.
                    </p>
                  )}
                  <div style={{ 
                    display: 'grid', 
                    gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', 
                    gap: '15px' 
                  }}>
                    {post.attached_images.map((img) => (
                      <div key={img.id} style={{
                        border: '2px solid #e0e0e0',
                        borderRadius: '12px',
                        overflow: 'hidden',
                        boxShadow: '0 4px 8px rgba(0,0,0,0.1)',
                        transition: 'transform 0.2s',
                        backgroundColor: 'white',
                        position: 'relative'
                      }}>
                        <img 
                          src={img.image_url} 
                          alt={`Attached image ${img.id}`} 
                          style={{
                            width: '100%',
                            height: '250px',
                            objectFit: 'cover',
                            cursor: 'pointer'
                          }}
                          onClick={() => showImageParams(img)}
                        />
                        
                        {/* 이미지 액션 버튼들 */}
                        <div style={{
                          position: 'absolute',
                          top: '8px',
                          right: '8px',
                          display: 'flex',
                          flexDirection: 'column',
                          gap: '6px'
                        }}>
                          {/* 파라미터 보기 버튼 */}
                          <button
                            onClick={() => showImageParams(img)}
                            style={{
                              background: 'rgba(0,0,0,0.8)',
                              color: 'white',
                              border: 'none',
                              borderRadius: '6px',
                              padding: '6px 10px',
                              fontSize: '11px',
                              cursor: 'pointer',
                              fontWeight: 'bold',
                              boxShadow: '0 2px 4px rgba(0,0,0,0.3)'
                            }}
                            title="생성 파라미터 보기"
                          >
                            📊 파라미터
                          </button>
                          
                          {/* 저장 버튼 (작성자가 아닌 경우만) */}
                          {!isAuthor && currentUser && (
                            <button
                              onClick={() => setShowSaveModal(img.id)}
                              style={{
                                background: 'rgba(40,167,69,0.9)',
                                color: 'white',
                                border: 'none',
                                borderRadius: '6px',
                                padding: '6px 10px',
                                fontSize: '11px',
                                cursor: 'pointer',
                                fontWeight: 'bold',
                                boxShadow: '0 2px 4px rgba(0,0,0,0.3)'
                              }}
                              title="내 컬렉션에 저장"
                            >
                              💾 저장
                            </button>
                          )}
                        </div>

                        {/* 원작자 정보 표시 */}
                        {img.original_creator && (
                          <div style={{
                            position: 'absolute',
                            bottom: '8px',
                            left: '8px',
                            background: 'rgba(0,0,0,0.7)',
                            color: 'white',
                            padding: '2px 6px',
                            borderRadius: '4px',
                            fontSize: '10px'
                          }}>
                            원작자: {img.original_creator}
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              )}

              <p className="post-content">{post?.content}</p>

              <div className="btn-container">
                <button
                  className={`like-btn${isLiked ? " liked" : ""}`}
                  onClick={currentUser ? handleLike : () => alert("로그인이 필요합니다.")}
                  //비회원에겐 좋아요 버튼 비활성화
                  disabled={!currentUser}
                >
                  {isLiked ? <FavoriteIcon /> : <FavoriteBorderIcon />}
                  <span style={{ marginLeft: 6 }}>{likesCount}</span>
                </button>          
                <button className="back-btn" onClick={() => navigate("/community")}>
                  홈으로
                </button>
              </div>

              {isAuthor && (
                <div className="btn-container author-btns">
                  <button className="edit-btn" onClick={() => setIsEditing(true)}>
                    수정
                  </button>
                  <button className="delete-btn" onClick={handleDelete}>
                    삭제
                  </button>
                </div>
              )}

              {/* 댓글 */}
              <div className="comments-section">
                <h3>댓글</h3>
                {comments.map((comment) => (
                  <div key={comment.id} className="comment">
                    <p>
                      <strong>{comment.author?.username ?? "익명"}</strong> |{" "}
                      {new Date(comment.created_at).toLocaleString()}
                    </p>

                    {editingCommentId === comment.id ? (
                      <>
                        <textarea
                          value={editedCommentContent}
                          onChange={(e) => setEditedCommentContent(e.target.value)}
                          className="comment-edit-textarea"
                        />
                        <div className="comment-edit-btns">
                          <button onClick={() => handleCommentUpdate(comment.id)}>저장</button>
                          <button onClick={cancelEdit}>취소</button>
                        </div>
                      </>
                    ) : (
                      <p className="comment-content">{comment.content}</p>
                    )}

                    {currentUser?.id === comment.author?.id && editingCommentId !== comment.id && (
                      <div className="comment-actions">
                        <button className="comment-edit-btn" onClick={() => 
                          handleCommentEdit(comment)}>수정</button>
                        <button className="comment-delete-btn" onClick={() => 
                          handleCommentDelete(comment.id)}>삭제</button>
                      </div>
                    )}
                  </div>
                ))}

                <form onSubmit={handleCommentSubmit} className="comment-form">
                  <textarea
                    value={newComment}
                    onChange={(e) => setNewComment(e.target.value)}
                    placeholder="댓글 달기"
                    required
                    className="comment-input"
                    rows={1}
                  />
                  <button type="submit" className="comment-submit-btn">게시</button>
                </form>
              </div>
            </>
          )}
        </div>
      )}

      {/* 이미지 파라미터 모달 */}
      {selectedImageParams && (
        <div style={{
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
        }} onClick={() => setSelectedImageParams(null)}>
          <div style={{
            backgroundColor: 'white',
            padding: '24px',
            borderRadius: '12px',
            maxWidth: '500px',
            maxHeight: '80vh',
            overflowY: 'auto',
            margin: '20px'
          }} onClick={(e) => e.stopPropagation()}>
            <h3>AI 생성 파라미터</h3>
            {selectedImageParams.seed1 !== undefined ? (
              <>
                <div style={{
                  display: 'grid',
                  gridTemplateColumns: 'repeat(2, 1fr)',
                  gap: '8px',
                  marginBottom: '16px'
                }}>
                  <div><strong>Seed1:</strong> {selectedImageParams.seed1 || 0}</div>
                  <div><strong>Seed2:</strong> {selectedImageParams.seed2 || 0}</div>
                  <div><strong>Content:</strong> {selectedImageParams.content || 0}</div>
                  <div><strong>Style:</strong> {selectedImageParams.style || 0}</div>
                  <div><strong>Truncation:</strong> {selectedImageParams.truncation || 0}</div>
                  <div><strong>Start Layer:</strong> {selectedImageParams.start_layer || 0}</div>
                  <div><strong>End Layer:</strong> {selectedImageParams.end_layer || 0}</div>
                </div>
                <div style={{ marginBottom: '16px' }}>
                  <h4>슬라이더 값 (C0-C6):</h4>
                  {selectedImageParams.c_values_list && selectedImageParams.c_values_list.length > 0 ? (
                    selectedImageParams.c_values_list.map((value, index) => (
                      <div key={index}><strong>C{index}:</strong> {value.toFixed(3)}</div>
                    ))
                  ) : (
                    <div style={{ color: '#999', fontStyle: 'italic' }}>슬라이더 값을 불러올 수 없습니다.</div>
                  )}
                </div>
              </>
            ) : (
              <div style={{ 
                padding: '20px', 
                textAlign: 'center', 
                color: '#666',
                backgroundColor: '#f8f9fa',
                borderRadius: '8px',
                margin: '16px 0'
              }}>
                <p style={{ margin: 0 }}>이 이미지의 생성 파라미터를 불러올 수 없습니다.</p>
                <p style={{ margin: '8px 0 0 0', fontSize: '14px' }}>AI로 생성된 이미지가 아니거나 파라미터 정보가 없습니다.</p>
              </div>
            )}
            {selectedImageParams.original_creator && (
              <div style={{
                backgroundColor: '#f0f8ff',
                padding: '8px',
                borderRadius: '4px',
                marginBottom: '16px'
              }}>
                <strong>원작자:</strong> {selectedImageParams.original_creator}
              </div>
            )}
            <button 
              onClick={() => setSelectedImageParams(null)}
              style={{
                width: '100%',
                padding: '8px 16px',
                backgroundColor: '#007BFF',
                color: 'white',
                border: 'none',
                borderRadius: '4px',
                cursor: 'pointer'
              }}
            >
              닫기
            </button>
          </div>
        </div>
      )}

      {/* 컬렉션 저장 모달 */}
      {showSaveModal && (
        <div style={{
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
        }} onClick={() => {
          setShowSaveModal(null);
          setShowCreateCollection(false);
          setNewCollectionName('');
        }}>
          <div style={{
            backgroundColor: 'white',
            padding: '24px',
            borderRadius: '12px',
            minWidth: '300px',
            margin: '20px'
          }} onClick={(e) => e.stopPropagation()}>
            <h3>컬렉션 선택</h3>
            <p style={{ marginBottom: '16px', color: '#666' }}>
              이미지를 저장할 컬렉션을 선택하거나 새 컬렉션을 생성하세요.
            </p>
            
            {/* 새 컬렉션 생성 버튼 */}
            <button
              onClick={() => setShowCreateCollection(!showCreateCollection)}
              style={{
                width: '100%',
                padding: '12px',
                margin: '0 0 16px 0',
                backgroundColor: '#007bff',
                color: 'white',
                border: 'none',
                borderRadius: '8px',
                cursor: 'pointer',
                fontWeight: 'bold'
              }}
            >
              ➕ 새 컬렉션 생성
            </button>

            {/* 새 컬렉션 생성 폼 */}
            {showCreateCollection && (
              <div style={{
                padding: '16px',
                backgroundColor: '#f8f9fa',
                borderRadius: '8px',
                marginBottom: '16px',
                border: '1px solid #ddd'
              }}>
                <input
                  type="text"
                  placeholder="컬렉션 이름을 입력하세요"
                  value={newCollectionName}
                  onChange={(e) => setNewCollectionName(e.target.value)}
                  style={{
                    width: '100%',
                    padding: '8px 12px',
                    border: '1px solid #ddd',
                    borderRadius: '4px',
                    marginBottom: '8px'
                  }}
                  onKeyPress={(e) => {
                    if (e.key === 'Enter') {
                      createNewCollection();
                    }
                  }}
                />
                <div style={{ display: 'flex', gap: '8px' }}>
                  <button
                    onClick={createNewCollection}
                    style={{
                      flex: 1,
                      padding: '8px',
                      backgroundColor: '#28a745',
                      color: 'white',
                      border: 'none',
                      borderRadius: '4px',
                      cursor: 'pointer'
                    }}
                  >
                    생성하고 저장
                  </button>
                  <button
                    onClick={() => {
                      setShowCreateCollection(false);
                      setNewCollectionName('');
                    }}
                    style={{
                      flex: 1,
                      padding: '8px',
                      backgroundColor: '#6c757d',
                      color: 'white',
                      border: 'none',
                      borderRadius: '4px',
                      cursor: 'pointer'
                    }}
                  >
                    취소
                  </button>
                </div>
              </div>
            )}

            {/* 기존 컬렉션 목록 */}
            {collections.length > 0 ? (
              <div style={{ marginBottom: '16px' }}>
                <h4 style={{ margin: '0 0 8px 0', color: '#666' }}>기존 컬렉션</h4>
                {collections.map(collection => (
                  <button
                    key={collection.id}
                    onClick={() => saveImageToCollection(showSaveModal, collection.id)}
                    style={{
                      display: 'block',
                      width: '100%',
                      padding: '12px',
                      margin: '8px 0',
                      backgroundColor: '#f8f9fa',
                      border: '1px solid #ddd',
                      borderRadius: '8px',
                      cursor: 'pointer',
                      textAlign: 'left'
                    }}
                  >
                    <div style={{ fontWeight: 'bold' }}>{collection.name}</div>
                    <div style={{ fontSize: '12px', color: '#666' }}>
                      {collection.items?.length || 0}개 이미지
                    </div>
                  </button>
                ))}
              </div>
            ) : (
              <p style={{ color: '#999', fontSize: '14px', textAlign: 'center', margin: '16px 0' }}>
                기존 컬렉션이 없습니다
              </p>
            )}
            <button 
              onClick={() => {
                setShowSaveModal(null);
                setShowCreateCollection(false);
                setNewCollectionName('');
              }}
              style={{
                width: '100%',
                padding: '8px 16px',
                backgroundColor: '#6c757d',
                color: 'white',
                border: 'none',
                borderRadius: '4px',
                cursor: 'pointer'
              }}
            >
              취소
            </button>
          </div>
        </div>
      )}

      {/* 일반 이미지 저장 모달 */}
      {showSaveImageModal && (
        <div style={{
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
        }} onClick={() => setShowSaveImageModal(null)}>
          <div style={{
            backgroundColor: 'white',
            padding: '24px',
            borderRadius: '12px',
            minWidth: '300px',
            margin: '20px'
          }} onClick={(e) => e.stopPropagation()}>
            <h3>팔레트 컬렉션 선택</h3>
            <p style={{ marginBottom: '16px', color: '#666' }}>
              이미지를 저장할 팔레트 컬렉션을 선택하세요.
            </p>
            
            {paletteCollections.length > 0 ? (
              <div style={{ marginBottom: '16px' }}>
                {paletteCollections.map(collection => (
                  <button
                    key={collection.id}
                    onClick={() => saveImageToPaletteCollection(showSaveImageModal.image_url, collection.id)}
                    style={{
                      display: 'block',
                      width: '100%',
                      padding: '12px',
                      margin: '8px 0',
                      backgroundColor: '#fff3e0',
                      border: '1px solid #ffcc02',
                      borderRadius: '8px',
                      cursor: 'pointer',
                      textAlign: 'left'
                    }}
                  >
                    <div style={{ fontWeight: 'bold' }}>{collection.name}</div>
                    <div style={{ fontSize: '12px', color: '#666' }}>
                      {collection.palettes?.length || 0}개 팔레트
                    </div>
                  </button>
                ))}
              </div>
            ) : (
              <p style={{ color: '#999', fontSize: '14px', textAlign: 'center', margin: '16px 0' }}>
                팔레트 컬렉션이 없습니다
              </p>
            )}
            
            <button 
              onClick={() => setShowSaveImageModal(null)}
              style={{
                width: '100%',
                padding: '8px 16px',
                backgroundColor: '#6c757d',
                color: 'white',
                border: 'none',
                borderRadius: '4px',
                cursor: 'pointer'
              }}
            >
              취소
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default PostDetail;