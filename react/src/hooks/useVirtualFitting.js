import { useState, useEffect, useCallback } from 'react';
import axiosInstance from '../components/axiosInstance';
import { getImageUrl } from '../utils/imageUtils';

export const useVirtualFitting = () => {
  // 상태
  const [collections, setCollections] = useState([]);
  const [imageCollections, setImageCollections] = useState([]);
  const [selectedImageCollection, setSelectedImageCollection] = useState(null);
  const [selectedImage, setSelectedImage] = useState(null);
  const [selectedPalette, setSelectedPalette] = useState(null);
  const [loading, setLoading] = useState(false);
  const [imageLoading, setImageLoading] = useState(false);
  const [error, setError] = useState(null);
  const [imageFile, setImageFile] = useState(null);
  const [palette, setPalette] = useState([]);
  const [editedPalette, setEditedPalette] = useState([]);
  const [paletteLoading, setPaletteLoading] = useState(false);
  const [transferLoading, setTransferLoading] = useState(false);
  const [resultImg, setResultImg] = useState(null);
  const [imagePreview, setImagePreview] = useState(null);
  const [paletteCount, setPaletteCount] = useState(4);
  const [activeTab, setActiveTab] = useState('palette');
  const [selectedCollectionForSave, setSelectedCollectionForSave] = useState(null);
  const [showCreateCollection, setShowCreateCollection] = useState(false);
  const [newCollectionName, setNewCollectionName] = useState('');

  // 컴포넌트 언마운트 시 blob URL 정리
  useEffect(() => {
    return () => {
      if (resultImg && resultImg.startsWith('blob:')) {
        URL.revokeObjectURL(resultImg);
      }
    };
  }, [resultImg]);

  // 상태 로드
  useEffect(() => {
    handleLoadCollection();
    handleLoadImageCollection();
  }, []);

  // 유틸리티 함수들
  const hexToRgb = (hex) => {
    const result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex);
    return result ? [
      parseInt(result[1], 16),
      parseInt(result[2], 16),
      parseInt(result[3], 16)
    ] : null;
  };

  const rgbToHex = (r, g, b) => {
    return "#" + ((1 << 24) + (r << 16) + (g << 8) + b).toString(16).slice(1);
  };

  // 팔레트 컬렉션 불러오기
  const handleLoadCollection = () => {
    setLoading(true);
    setError(null);
    axiosInstance
      .get('/palette/api/collection/')
      .then(response => {
        setCollections(response.data);
      })
      .catch(err => {
        console.error('컬렉션 불러오기 실패', err);
        setError('불러오는 중 오류가 발생했습니다.');
      })
      .finally(() => setLoading(false));
  };

  // 이미지 컬렉션 불러오기
  const handleLoadImageCollection = () => {
    setImageLoading(true);
    setError(null);
    
    // generator 컬렉션만 가져오기
    axiosInstance.get('/generator/collections/')
      .then((response) => {
        console.log('API 응답 원본 데이터:', response.data);
        
        // generator 컬렉션만 사용
        const allCollections = Array.isArray(response.data) ? response.data.map(collection => {
          console.log('컬렉션 변환 전:', collection);
          
          const transformed = {
            id: collection.id,
            collection_id: collection.id,
            name: collection.name,
            description: collection.description,
            image_count: collection.image_count, // 백엔드에서 계산된 개수 보존
            items: collection.items, // 원본 items 배열 보존
            images: Array.isArray(collection.items) ? collection.items.map(item => ({
              id: item.image_data.id,
              image_url: item.image_url,
              type: item.image_type,
              parameters: item.image_data.parameters,
              created_at: item.image_data.created_at
            })) : []
          };
          
          console.log('컬렉션 변환 후:', transformed);
          return transformed;
        }) : [];
        
        console.log('이미지 컬렉션 로드 완료:', allCollections);
        
        // 각 컬렉션의 상세 정보 로깅
        allCollections.forEach((collection, index) => {
          console.log(`컬렉션 ${index + 1}:`, {
            id: collection.id,
            name: collection.name,
            image_count: collection.image_count,
            items: collection.items,
            items_length: collection.items?.length
          });
        });
        
        setImageCollections(allCollections);
        setSelectedImageCollection(null);
        
        // 저장용 컬렉션 목록도 설정 (첫 번째 컬렉션을 기본 선택)
        if (allCollections.length > 0 && !selectedCollectionForSave) {
          console.log('기본 컬렉션 설정:', allCollections[0]);
          setSelectedCollectionForSave(allCollections[0]);
        }
      })
      .catch(err => {
        console.error('이미지 컬렉션 불러오기 실패', err);
        setError('이미지 컬렉션 불러오는 중 오류가 발생했습니다.');
      })
      .finally(() => setImageLoading(false));
  };

  // 새 컬렉션 생성
  const createNewCollection = async () => {
    if (!newCollectionName.trim()) {
      alert('컬렉션 이름을 입력해주세요.');
      return;
    }

    try {
      const response = await axiosInstance.post('/generator/collections/', {
        name: newCollectionName.trim(),
        is_public: false
      });
      
      console.log('새 컬렉션 생성 완료:', response.data);
      
      // 컬렉션 목록 새로고침
      await handleLoadImageCollection();
      
      // 새로 생성된 컬렉션을 선택
      setSelectedCollectionForSave(response.data);
      
      // 새 컬렉션 생성 모드 해제
      setShowCreateCollection(false);
      setNewCollectionName('');
      
      alert(`컬렉션 "${response.data.name}"이 생성되었습니다!`);
      
    } catch (error) {
      console.error('컬렉션 생성 실패:', error);
      alert('컬렉션 생성에 실패했습니다.');
    }
  };

  // 이미지 컬렉션 선택
  const handleSelectImageCollection = (collection) => {
    setSelectedImageCollection(collection);
    setSelectedImage(null);
  };

  // 이미지 선택
  const handleSelectImage = useCallback((image) => {
    // 이미 같은 이미지가 선택되어 있다면 중복 선택 방지 (고유 ID로 비교)
    if (selectedImage && selectedImage.uniqueId === image.uniqueId) {
      return;
    }
    
    // 기존 blob URL 정리 (메모리 누수 방지)
    if (imagePreview && imagePreview.startsWith('blob:')) {
      URL.revokeObjectURL(imagePreview);
    }
    if (resultImg && resultImg.startsWith('blob:')) {
      URL.revokeObjectURL(resultImg);
    }
    
    // 모든 상태를 한 번에 업데이트
    setSelectedImage(image);
    setImagePreview(getImageUrl(image.image_url));
    setImageFile(null); // 파일 업로드 상태 초기화
    setPalette([]);
    setEditedPalette([]);
    setSelectedPalette(null);
    setResultImg(null);
    setError(null);
  }, [selectedImage, imageFile, imagePreview, resultImg]);

  // 통합된 팔레트 추출 함수
  const handleExtractPalette = async () => {
    if (selectedImage) {
      setPaletteLoading(true);
      axiosInstance
        .post('/colorai/api/image-palette/', {
          image_id: selectedImage.id,
          k: paletteCount
        })
        .then(response => {
          const hexColors = response.data.hex_palette;
          setSelectedPalette(hexColors);
          setEditedPalette(response.data.palette);
          setPalette(response.data.palette);
        })
        .catch(err => {
          console.error('이미지 팔레트 추출 실패', err);
          setError('이미지에서 팔레트 추출 중 오류가 발생했습니다.');
        })
        .finally(() => setPaletteLoading(false));
    } else if (imageFile) {
      setPaletteLoading(true);
      const formData = new FormData();
      formData.append('image', imageFile);
      formData.append('k', paletteCount);
      try {
        const res = await axiosInstance.post('/colorai/api/palette/', formData);
        setPalette(res.data.palette);
        setEditedPalette(res.data.palette);
        const hexColors = Array.isArray(res.data.palette) ? res.data.palette.map(color => rgbToHex(color[0], color[1], color[2])) : [];
        setSelectedPalette(hexColors);
      } catch (err) {
        console.error('팔레트 추출 실패', err);
        setError('팔레트 추출 중 오류가 발생했습니다.');
      } finally {
        setPaletteLoading(false);
      }
    } else {
      setError('이미지를 선택하거나 업로드해주세요.');
    }
  };

  // 색상 전송 함수
  const handleTransfer = async () => {
    if (!imageFile && !selectedImage) {
      setError('이미지를 선택하거나 업로드해주세요.');
      return;
    }

    if (editedPalette.length === 0) {
      setError('팔레트를 먼저 추출해주세요.');
      return;
    }

    if (palette.length === 0) {
      setError('원본 팔레트가 없습니다. 색상을 다시 추출해주세요.');
      return;
    }

    setTransferLoading(true);
    const formData = new FormData();

    try {
      if (selectedImage) {
        // 컬렉션 이미지의 경우 URL에서 blob으로 변환
        const fullImageUrl = getImageUrl(selectedImage.image_url);
        const response = await fetch(fullImageUrl);
        const blob = await response.blob();
        const file = new File([blob], 'selected_image.jpg', { type: blob.type });
        formData.append('image', file);
      } else {
        formData.append('image', imageFile);
      }

      // 백엔드에서 기대하는 파라미터 이름으로 전송
      formData.append('original_palette', JSON.stringify(palette));
      formData.append('new_palette', JSON.stringify(editedPalette));

      const res = await axiosInstance.post('/colorai/api/transfer/', formData, {
        responseType: 'blob', // 바이너리 이미지 응답 처리
        timeout: 180000 // 3분 (180초) 타임아웃 설정 - AI 색상 변경 처리 시간 고려
      });
      
      // blob 데이터를 URL로 변환
      const imageUrl = URL.createObjectURL(res.data);
      
      setResultImg(imageUrl);
      setError(null);
    } catch (err) {
      console.error('색상 전송 실패', err);
      setError('색상 전송 중 오류가 발생했습니다.');
    } finally {
      setTransferLoading(false);
    }
  };

  // 이미지 파일 업로드 핸들러
  const handleFileUpload = (event) => {
    const file = event.target.files[0];
    if (file) {
      // 기존 blob URL 정리 (메모리 누수 방지)
      if (imagePreview && imagePreview.startsWith('blob:')) {
        URL.revokeObjectURL(imagePreview);
      }
      if (resultImg && resultImg.startsWith('blob:')) {
        URL.revokeObjectURL(resultImg);
      }
      
      setImageFile(file);
      setImagePreview(URL.createObjectURL(file));
      setSelectedImage(null); // 컬렉션에서 선택된 이미지 해제
      setPalette([]);
      setEditedPalette([]);
      setSelectedPalette(null);
      setResultImg(null);
      setError(null);
    }
  };

  // 팔레트 색상 업데이트
  const updatePaletteColor = (index, color) => {
    const newPalette = [...editedPalette];
    newPalette[index] = [color.r, color.g, color.b];
    setEditedPalette(newPalette);

    const newHexPalette = [...selectedPalette];
    newHexPalette[index] = rgbToHex(color.r, color.g, color.b);
    setSelectedPalette(newHexPalette);
  };

  // 팔레트 색상 수 변경
  const handlePaletteCountChange = (newCount) => {
    setPaletteCount(newCount);
    if (editedPalette.length > 0) {
      handleExtractPalette();
    }
  };

  // 초기화
  const handleReset = () => {
    // 기존 blob URL 정리 (메모리 누수 방지)
    if (resultImg && resultImg.startsWith('blob:')) {
      URL.revokeObjectURL(resultImg);
    }
    if (imagePreview && imagePreview.startsWith('blob:')) {
      URL.revokeObjectURL(imagePreview);
    }
    
    setImageFile(null);
    setImagePreview(null);
    setSelectedImage(null);
    setPalette([]);
    setEditedPalette([]);
    setSelectedPalette(null);
    setResultImg(null);
    setError(null);
  };

  // 컬렉션에 저장
  const handleSaveToCollection = async () => {
    if (!resultImg) {
      alert('저장할 변환 결과 이미지가 없습니다.');
      return;
    }

    if (!selectedCollectionForSave) {
      alert('저장할 컬렉션을 선택해주세요.');
      return;
    }

    try {
      setError(null);
      
      console.log('=== 저장 시작 ===');
      console.log('resultImg:', resultImg);
      console.log('selectedImage:', selectedImage);
      console.log('selectedCollectionForSave:', selectedCollectionForSave);
      
      // resultImg를 blob으로 변환
      const response = await fetch(resultImg);
      const blob = await response.blob();
      
      console.log('blob 크기:', blob.size, 'bytes');
      console.log('blob 타입:', blob.type);
      
      // FormData 생성
      const formData = new FormData();
      formData.append('image', blob, 'colored_image.jpg');
      
      // 선택된 컬렉션 이름 사용
      formData.append('collection_name', selectedCollectionForSave.name);
      
      console.log('FormData 내용:');
      for (let [key, value] of formData.entries()) {
        console.log(`${key}:`, value);
      }

      console.log('API 요청 시작:', '/generator/collections/save-color-changed/');

      // 새로운 API 엔드포인트 사용
      const saveResponse = await axiosInstance.post('/generator/collections/save-color-changed/', formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      });

      console.log('응답 받음:', saveResponse.status, saveResponse.data);

      if (saveResponse.status === 201) {
        const responseData = saveResponse.data;
        alert(`컬렉션 "${responseData.collection_name}"에 성공적으로 저장되었습니다!`);
        // 이미지 컬렉션 새로고침
        handleLoadImageCollection();
      }
    } catch (err) {
      console.error('컬렉션 저장 실패:', err);
      console.error('응답 데이터:', err.response?.data);
      console.error('응답 상태:', err.response?.status);
      console.error('응답 헤더:', err.response?.headers);
      
      const errorMessage = err.response?.data?.error || err.response?.data?.message || '컬렉션 저장 중 오류가 발생했습니다.';
      alert(errorMessage);
    }
  };

  return {
    // 상태
    collections,
    imageCollections,
    selectedImageCollection,
    selectedImage,
    selectedPalette,
    loading,
    imageLoading,
    error,
    imageFile,
    palette,
    editedPalette,
    paletteLoading,
    transferLoading,
    resultImg,
    imagePreview,
    paletteCount,
    activeTab,
    selectedCollectionForSave,
    showCreateCollection,
    newCollectionName,

    // 상태 설정 함수
    setCollections,
    setImageCollections,
    setSelectedImageCollection,
    setSelectedImage,
    setSelectedPalette,
    setError,
    setEditedPalette,
    setActiveTab,
    setResultImg,
    setSelectedCollectionForSave,
    setShowCreateCollection,
    setNewCollectionName,

    // 액션 함수
    handleLoadCollection,
    handleLoadImageCollection,
    handleSelectImageCollection,
    handleSelectImage,
    handleExtractPalette,
    handleTransfer,
    handleFileUpload,
    updatePaletteColor,
    handlePaletteCountChange,
    handleReset,

    // 유틸리티 함수
    hexToRgb,
    rgbToHex,

    // 저장 함수
    handleSaveToCollection,
    createNewCollection,

    // 저장 관련 상태
    selectedCollectionForSave
  };
}; 