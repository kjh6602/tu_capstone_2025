import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import axiosInstance from "../components/axiosInstance";
import jwtDecode from "jwt-decode";

export const usePostDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  
  // 상태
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
  const [viewCount, setViewCount] = useState(0);
  const [collections, setCollections] = useState([]);
  const [paletteCollections, setPaletteCollections] = useState([]);
  const [selectedImageParams, setSelectedImageParams] = useState(null);
  const [showSaveModal, setShowSaveModal] = useState(null);
  const [showSaveImageModal, setShowSaveImageModal] = useState(null);
  const [showCreateCollection, setShowCreateCollection] = useState(false);
  const [newCollectionName, setNewCollectionName] = useState('');

  // 초기 데이터 로딩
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
          const postData = postRes.value.data;
          setPost(postData);
          setLikesCount(postData.likes_count || 0); 
          setIsLiked(postData.current_user_liked || false);
          setViewCount(postData.view_count || 0);
          setEditPost({
            title: postData.title,
            content: postData.content,
            images: [],
          });
          if (postData.images && postData.images.length > 0) {
            setPreviewImage(postData.images[0].image_url);
          }
          
          console.log('게시글 로딩 완료:', {
            id: postData.id,
            title: postData.title,
            likes_count: postData.likes_count,
            current_user_liked: postData.current_user_liked,
            view_count: postData.view_count,
            images: postData.images,
            attached_images: postData.attached_images
          });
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

  // 포스트 편집 관련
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

  const handleEdit = () => {
    setIsEditing(true);
  };

  const handleCancelEdit = () => {
    setIsEditing(false);
    setEditPost({ title: post.title, content: post.content, images: [] });
    setPreviewImage(post.images.length > 0 ? post.images[0].image_url : null);
    setFileName("");
  };

  const handleUpdate = async () => {
    const formData = new FormData();
    formData.append("title", editPost.title);
    formData.append("content", editPost.content);
    editPost.images.forEach((image) => {
      formData.append("images", image);
    });

    try {
      await axiosInstance.put(`/blog/api/posts/${id}/`, formData, {
        headers: { "Content-Type": "multipart/form-data" },
      });
      window.location.reload();
    } catch (err) {
      setError("게시글 업데이트에 실패했습니다.");
    }
  };

  const handleDelete = async () => {
    if (window.confirm("정말로 이 게시글을 삭제하시겠습니까?")) {
      try {
        await axiosInstance.delete(`/blog/api/posts/${id}/`);
        navigate("/");
      } catch (err) {
        setError("게시글 삭제에 실패했습니다.");
      }
    }
  };

  // 좋아요 관련
  const handleLike = async () => {
    try {
      console.log('좋아요 요청 시작:', { postId: id, currentLiked: isLiked, currentCount: likesCount });
      
      const response = await axiosInstance.post(`/blog/api/posts/${id}/like/`);
      
      console.log('좋아요 응답:', response.data);
      
      // 응답 데이터 검증 및 설정
      const newLikesCount = response.data.likes_count !== undefined ? response.data.likes_count : response.data.count;
      const newLikedStatus = response.data.liked !== undefined ? response.data.liked : response.data.status;
      
      setLikesCount(newLikesCount);
      setIsLiked(newLikedStatus);
      
      console.log('좋아요 상태 업데이트:', {
        likes_count: newLikesCount,
        liked: newLikedStatus
      });
    } catch (err) {
      console.error('좋아요 처리 실패:', err);
      console.error('에러 응답:', err.response?.data);
      alert('좋아요 처리 중 오류가 발생했습니다.');
    }
  };

  // 댓글 관련
  const handleAddComment = async () => {
    if (newComment.trim() === "") return;

    try {
      const response = await axiosInstance.post(`/blog/api/posts/${id}/comments/`, {
        content: newComment,
      });
      setComments([...comments, response.data]);
      setNewComment("");
    } catch (err) {
      setError("댓글 추가에 실패했습니다.");
    }
  };

  const handleEditComment = (commentId, content) => {
    setEditingCommentId(commentId);
    setEditedCommentContent(content);
  };

  const handleUpdateComment = async (commentId) => {
    try {
      const response = await axiosInstance.put(`/blog/api/comments/${commentId}/`, {
        content: editedCommentContent,
      });
      setComments(Array.isArray(comments) ? comments.map(comment => 
        comment.id === commentId ? response.data : comment
      ) : []);
      setEditingCommentId(null);
      setEditedCommentContent("");
    } catch (err) {
      setError("댓글 수정에 실패했습니다.");
    }
  };

  const handleDeleteComment = async (commentId) => {
    if (window.confirm("정말로 이 댓글을 삭제하시겠습니까?")) {
      try {
        await axiosInstance.delete(`/blog/api/comments/${commentId}/`);
        setComments(comments.filter(comment => comment.id !== commentId));
      } catch (err) {
        setError("댓글 삭제에 실패했습니다.");
      }
    }
  };

  // 컬렉션 관련
  const saveImageToCollection = async (imageData, collectionId) => {
    try {
      console.log('이미지 저장 시도:', { imageData, collectionId });
      
      // 먼저 이미지가 이미 컬렉션에 있는지 확인
      let checkEndpoint = imageData.type === 'upload' 
        ? '/generator/collections/check-upload-image/'
        : '/generator/collections/check-image/';
      
      const checkResponse = await axiosInstance.post(checkEndpoint, {
        [imageData.type === 'upload' ? 'post_image_id' : 'image_id']: imageData.id,
        collection_id: collectionId
      });

      // 이미 저장된 이미지인 경우
      if (checkResponse.data.exists) {
        alert('이미 컬렉션에 저장된 이미지입니다.');
        setShowSaveModal(null);
        return;
      }
      
      // 이미지 저장 진행
      if (imageData.type === 'upload') {
        // 일반 업로드 이미지 저장
        await axiosInstance.post('/generator/collections/add-upload-image/', {
          post_image_id: imageData.id,
          collection_id: collectionId
        });
      } else {
        // AI 생성 이미지 저장 (기존 로직)
        await axiosInstance.post('/generator/collections/add-image/', {
          image_id: imageData.id,
          collection_id: collectionId
        });
      }
      
      alert('이미지가 컬렉션에 저장되었습니다!');
      setShowSaveModal(null);
    } catch (error) {
      // 권한 없음 에러만 표시
      if (error.response?.status === 403) {
        alert('권한이 없습니다.');
      } else if (error.response?.status !== 400) { // 400 에러는 무시 (이미 위에서 처리)
        alert('이미지 저장에 실패했습니다.');
        console.error('이미지 저장 실패:', error);
      }
    }
  };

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
      
      setCollections(prev => [response.data, ...prev]);
      
      if (showSaveModal) {
        await saveImageToCollection(showSaveModal, response.data.id);
      }
      
      setNewCollectionName('');
      setShowCreateCollection(false);
    } catch (error) {
      console.error('컬렉션 생성 실패:', error);
      alert('컬렉션 생성에 실패했습니다.');
    }
  };

  const saveImageToPaletteCollection = async (imageUrl, collectionId) => {
    try {
      alert('이미지가 팔레트 컬렉션에 저장되었습니다!');
      setShowSaveImageModal(null);
    } catch (error) {
      console.error('이미지 저장 실패:', error);
      alert('이미지 저장에 실패했습니다.');
    }
  };

  const showImageParams = (image) => {
    setSelectedImageParams(image);
  };

  // 이미지 다운로드 함수
  const downloadImage = async (imageUrl, imageName = 'generated_image') => {
    try {
      console.log('이미지 다운로드 시작:', imageUrl);
      
      // 이미지 fetch
      const response = await fetch(imageUrl);
      if (!response.ok) {
        throw new Error('이미지를 가져올 수 없습니다.');
      }
      
      // blob으로 변환
      const blob = await response.blob();
      
      // 다운로드 링크 생성
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      
      // 파일명 설정 (확장자 추가)
      const extension = imageUrl.includes('.png') ? 'png' : 'jpg';
      link.download = `${imageName}.${extension}`;
      
      // 임시로 DOM에 추가하고 클릭
      document.body.appendChild(link);
      link.click();
      
      // 정리
      document.body.removeChild(link);
      window.URL.revokeObjectURL(url);
      
      console.log('이미지 다운로드 완료');
    } catch (error) {
      console.error('이미지 다운로드 실패:', error);
      alert('이미지 다운로드에 실패했습니다.');
    }
  };

  const isAuthor = currentUser?.id === post?.author?.id;

  return {
    // 상태
    post,
    loading,
    error,
    isEditing,
    editPost,
    previewImage,
    fileName,
    comments,
    newComment,
    currentUser,
    editingCommentId,
    editedCommentContent,
    likesCount,
    isLiked,
    viewCount,
    collections,
    paletteCollections,
    selectedImageParams,
    showSaveModal,
    showSaveImageModal,
    showCreateCollection,
    newCollectionName,
    isAuthor,
    
    // 상태 설정 함수
    setNewComment,
    setEditedCommentContent,
    setSelectedImageParams,
    setShowSaveModal,
    setShowSaveImageModal,
    setShowCreateCollection,
    setNewCollectionName,
    
    // 액션 함수
    handleChange,
    handleFileChange,
    handleEdit,
    handleCancelEdit,
    handleUpdate,
    handleDelete,
    handleLike,
    handleAddComment,
    handleEditComment,
    handleUpdateComment,
    handleDeleteComment,
    saveImageToCollection,
    createNewCollection,
    saveImageToPaletteCollection,
    showImageParams,
    downloadImage
  };
}; 