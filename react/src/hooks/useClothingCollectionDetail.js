import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import axiosInstance from '../components/axiosInstance';

export const useClothingCollectionDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  
  // 상태
  const [collection, setCollection] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [selectedImageParams, setSelectedImageParams] = useState(null);
  const [editingCollection, setEditingCollection] = useState(false);
  const [collectionForm, setCollectionForm] = useState({
    name: '',
    is_public: false
  });
  const [saving, setSaving] = useState(false);

  // 컬렉션 데이터 로딩
  useEffect(() => {
    loadCollection();
  }, [id]);

  const loadCollection = async () => {
    try {
      setLoading(true);
      setError(null);
      
      const response = await axiosInstance.get(`/generator/collections/${id}/`);
      console.log('컬렉션 데이터:', response.data);
      
      setCollection(response.data);
      setCollectionForm({
        name: response.data.name,
        is_public: response.data.is_public
      });
    } catch (error) {
      console.error('컬렉션 로딩 실패:', error);
      setError('컬렉션을 불러오는 중 오류가 발생했습니다.');
    } finally {
      setLoading(false);
    }
  };

  // 이미지 파라미터 표시
  const showImageParams = (image) => {
    console.log('이미지 파라미터 표시:', image);
    setSelectedImageParams(image);
  };

  // 이미지 삭제
  const deleteImage = async (imageId) => {
    if (!window.confirm('이 이미지를 삭제하시겠습니까?')) {
      return;
    }

    try {
      await axiosInstance.delete(`/generator/images/${imageId}/`);
      // 컬렉션 다시 로딩
      await loadCollection();
      alert('이미지가 삭제되었습니다.');
    } catch (error) {
      console.error('이미지 삭제 실패:', error);
      alert('이미지 삭제에 실패했습니다.');
    }
  };

  // 컬렉션 수정 모드 토글
  const toggleEditMode = () => {
    setEditingCollection(!editingCollection);
    if (!editingCollection) {
      // 수정 모드로 들어갈 때 현재 값으로 초기화
      setCollectionForm({
        name: collection.name,
        is_public: collection.is_public
      });
    }
  };

  // 컬렉션 정보 저장
  const saveCollection = async () => {
    if (!collectionForm.name.trim()) {
      alert('컬렉션 이름을 입력해주세요.');
      return;
    }

    try {
      setSaving(true);
      const response = await axiosInstance.patch(`/generator/collections/${id}/`, collectionForm);
      setCollection(response.data);
      setEditingCollection(false);
      alert('컬렉션 정보가 저장되었습니다.');
    } catch (error) {
      console.error('컬렉션 저장 실패:', error);
      alert('컬렉션 저장에 실패했습니다.');
    } finally {
      setSaving(false);
    }
  };

  // 컬렉션 삭제
  const deleteCollection = async () => {
    if (!window.confirm('이 컬렉션을 완전히 삭제하시겠습니까? 모든 이미지가 함께 삭제됩니다.')) {
      return;
    }

    try {
      await axiosInstance.delete(`/generator/collections/${id}/`);
      alert('컬렉션이 삭제되었습니다.');
      navigate('/mypage');
    } catch (error) {
      console.error('컬렉션 삭제 실패:', error);
      alert('컬렉션 삭제에 실패했습니다.');
    }
  };

  // 이미지 다운로드
  const downloadImage = async (imageUrl, imageName = 'image') => {
    try {
      const response = await fetch(imageUrl);
      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `${imageName}.jpg`;
      document.body.appendChild(a);
      a.click();
      window.URL.revokeObjectURL(url);
      document.body.removeChild(a);
    } catch (error) {
      console.error('이미지 다운로드 실패:', error);
      alert('이미지 다운로드에 실패했습니다.');
    }
  };

  // 뒤로가기
  const goBack = () => {
    navigate('/mypage');
  };

  return {
    // 상태
    collection,
    loading,
    error,
    selectedImageParams,
    editingCollection,
    collectionForm,
    saving,

    // 상태 설정 함수
    setSelectedImageParams,
    setCollectionForm,

    // 액션 함수
    showImageParams,
    deleteImage,
    toggleEditMode,
    saveCollection,
    deleteCollection,
    downloadImage,
    goBack,
    loadCollection
  };
};
