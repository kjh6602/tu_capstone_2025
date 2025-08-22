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
      const response = await axiosInstance.post(`/blog/api/posts/${id}/like/`);
      setLikesCount(response.data.likes_count);
      setIsLiked(response.data.liked);
    } catch (err) {
      console.error('좋아요 처리 실패:', err);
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
      setComments(comments.map(comment => 
        comment.id === commentId ? response.data : comment
      ));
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
      await axiosInstance.post(`/generator/collections/${collectionId}/images/`, {
        seed1: imageData.seed1,
        seed2: imageData.seed2,
        content: imageData.content,
        style: imageData.style,
        c0: imageData.c0,
        c1: imageData.c1,
        c6: imageData.c6,
        image_url: imageData.image_url
      });
      alert('이미지가 컬렉션에 저장되었습니다!');
      setShowSaveModal(null);
    } catch (error) {
      console.error('이미지 저장 실패:', error);
      alert('이미지 저장에 실패했습니다.');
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
    showImageParams
  };
}; 