import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import axiosInstance from '../components/axiosInstance';

export const useMypage = () => {
  const navigate = useNavigate();
  
  // 상태
  const [user, setUser] = useState(null);
  const [activeTab, setActiveTab] = useState('posts');
  const [posts, setPosts] = useState([]);
  const [likes, setLikes] = useState([]);
  const [collections, setCollections] = useState([]);
  const [clothingCollections, setClothingCollections] = useState([]);
  const [error, setError] = useState(null);
  const [uploading, setUploading] = useState(false);
  const [selectedImageParams, setSelectedImageParams] = useState(null);

  // 데이터 로딩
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

      if (u.status === 'fulfilled') {
        console.log('사용자 정보 로딩 완료:', u.value.data);
        setUser(u.value.data);
      } else {
        console.error('프로필 로드 실패:', u.reason);
      }

      if (p.status === 'fulfilled') setPosts(p.value.data);
      else console.error('내 글 로드 실패:', p.reason);

      if (l.status === 'fulfilled') setLikes(l.value.data);
      else console.error('좋아요 글 로드 실패:', l.reason);

      if (c.status === 'fulfilled') setCollections(c.value.data);
      else console.error('컬렉션 로드 실패:', c.reason);

      if (cc.status === 'fulfilled') {
        console.log('의상 컬렉션 데이터:', cc.value.data);
        setClothingCollections(cc.value.data);
      }
      else console.error('의상 컬렉션 로드 실패:', cc.reason);
    }

    loadAll().catch(err => {
      console.error('전체 로딩 오류:', err);
      setError('데이터를 불러오는 중 치명적 오류가 발생했습니다.');
    });
  }, []);

  // 아바타 업로드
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

      setUser(response.data);
    } catch (error) {
      console.error('아바타 업로드 실패:', error);
      alert('아바타 업로드에 실패했습니다.');
    } finally {
      setUploading(false);
    }
  };

  // 프로필 수정 페이지로 이동
  const handleEditProfile = () => {
    navigate('/profile/edit');
  };

  // 포스트 클릭 핸들러
  const handlePostClick = (postId) => {
    navigate(`/post/${postId}`);
  };

  // 팔레트 클릭 핸들러
  const handlePaletteClick = (collectionId) => {
    navigate(`/palette/${collectionId}`);
  };

  // 의상 컬렉션 클릭 핸들러
  const handleClothingCollectionClick = (collectionId) => {
    navigate(`/clothing-collection/${collectionId}`);
  };

  // 이미지 파라미터 보기
  const showImageParams = (image) => {
    setSelectedImageParams(image);
  };

  // 탭 변경
  const handleTabChange = (tab) => {
    setActiveTab(tab);
  };

  return {
    // 상태
    user,
    activeTab,
    posts,
    likes,
    collections,
    clothingCollections,
    error,
    uploading,
    selectedImageParams,

    // 상태 설정 함수
    setSelectedImageParams,

    // 액션 함수
    handleAvatarUpload,
    handleEditProfile,
    handlePostClick,
    handlePaletteClick,
    handleClothingCollectionClick,
    showImageParams,
    handleTabChange
  };
}; 