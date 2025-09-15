import { useState, useEffect } from 'react';
import { INITIAL_PARAMS } from '../constants/designerParams';
import { convertParamsToModelRange } from '../utils/parameterUtils';
import { 
  generateClothingImage, 
  loadCollections, 
  createCollection, 
  saveImageToCollection 
} from '../services/clothingApi';

export const useClothingGenerator = () => {
  // 상태 관리
  const [params, setParams] = useState(INITIAL_PARAMS);
  const [images, setImages] = useState({ input1: null, input2: null, output: null });
  const [loading, setLoading] = useState(false);
  const [collections, setCollections] = useState([]);
  const [selectedCollectionForSave, setSelectedCollectionForSave] = useState(null);
  const [newCollectionName, setNewCollectionName] = useState('');
  const [showCreateCollection, setShowCreateCollection] = useState(false);
  const [savedImageId, setSavedImageId] = useState(null);
  const [saveLoading, setSaveLoading] = useState(false);
  const [warnings, setWarnings] = useState([]);

  // 컬렉션 목록 로드
  const handleLoadCollections = async () => {
    try {
      const data = await loadCollections();
      setCollections(data);
      
      // 첫 번째 컬렉션을 기본 선택
      if (data.length > 0 && !selectedCollectionForSave) {
        setSelectedCollectionForSave(data[0]);
      }
    } catch (err) {
      console.error('컬렉션 로드 실패:', err);
    }
  };

  // 이미지 생성
  const handleGenerate = async () => {
    setLoading(true);
    setSavedImageId(null);
    setWarnings([]);
    
    const modelParams = convertParamsToModelRange(params);
    
    try {
      const data = await generateClothingImage(modelParams);
      const { input_image, output_image, warnings: serverWarnings } = data;

      setImages({
        input1: `data:image/png;base64,${input_image}`,
        output: `data:image/png;base64,${output_image}`
      });
      
      if (serverWarnings && serverWarnings.length > 0) {
        setWarnings(serverWarnings);
      }
    } catch (err) {
      if (err.response && err.response.data) {
        const errorData = err.response.data;
        alert(`이미지 생성 실패: ${errorData.error || err.message}\n${errorData.message || ''}`);
      } else {
        alert('이미지 생성 실패: ' + err.message);
      }
    }
    setLoading(false);
  };

  // 새 컬렉션 생성
  const createNewCollection = async () => {
    if (!newCollectionName.trim()) {
      alert('컬렉션 이름을 입력해주세요.');
      return;
    }

    try {
      const response = await createCollection(newCollectionName.trim());
      
      // 컬렉션 목록 새로고침
      await handleLoadCollections();
      
      // 새로 생성된 컬렉션을 선택
      setSelectedCollectionForSave(response);
      
      // 새 컬렉션 생성 모드 해제
      setShowCreateCollection(false);
      setNewCollectionName('');
      
      alert(`컬렉션 "${response.name}"이 생성되었습니다!`);
      
    } catch (error) {
      console.error('컬렉션 생성 실패:', error);
      alert('컬렉션 생성에 실패했습니다.');
    }
  };

  // 컬렉션에 저장 (기존 이미지 저장)
  const handleSaveToCollection = async () => {
    if (!images.output) {
      alert('저장할 이미지가 없습니다. 먼저 이미지를 생성하세요.');
      return;
    }

    if (!selectedCollectionForSave) {
      alert('저장할 컬렉션을 선택해주세요.');
      return;
    }

    setSaveLoading(true);
    
    try {
      // 기존 이미지를 blob으로 변환
      const response = await fetch(images.output);
      const blob = await response.blob();
      
      // FormData 생성
      const formData = new FormData();
      formData.append('image', blob, 'generated_image.jpg');
      formData.append('collection_name', selectedCollectionForSave.name);
      
      // AI 생성 파라미터도 함께 전송
      const modelParams = convertParamsToModelRange(params);
      formData.append('seed1', modelParams.seed1);
      formData.append('seed2', modelParams.seed2);
      formData.append('content', modelParams.content);
      formData.append('style', modelParams.style);
      formData.append('c0', modelParams.c0);
      formData.append('c1', modelParams.c1);
      formData.append('c6', modelParams.c6);

      // 저장 API 호출
      const saveResponse = await fetch('/generator/collections/save-ai-generated/', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('access_token')}`
        },
        body: formData
      });

      if (saveResponse.ok) {
        const responseData = await saveResponse.json();
        setSavedImageId(responseData.image_id);
        alert(`컬렉션 "${selectedCollectionForSave.name}"에 성공적으로 저장되었습니다!`);
      } else {
        throw new Error('저장 실패');
      }
    } catch (err) {
      console.error('저장 실패:', err);
      alert('저장 실패: ' + err.message);
    }
    setSaveLoading(false);
  };

  // 파라미터 변경
  const handleParamChange = (key, value) => {
    setParams(prev => ({ ...prev, [key]: parseFloat(value) }));
  };

  // 리셋
  const handleReset = () => {
    setParams(INITIAL_PARAMS);
    setImages({ input1: null, output: null });
    setSavedImageId(null);
    setNewCollectionName('');
    setShowCreateCollection(false);
    setWarnings([]);
  };

  // 다운로드
  const handleDownload = () => {
    if (!images.output) return;
    const link = document.createElement('a');
    link.href = images.output;
    link.download = 'generated_image.png';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  // 초기 로드
  useEffect(() => {
    handleLoadCollections();
  }, []);

  return {
    // 상태
    params,
    images,
    loading,
    collections,
    selectedCollectionForSave,
    newCollectionName,
    showCreateCollection,
    savedImageId,
    saveLoading,
    warnings,
    
    // 상태 설정 함수들
    setParams,
    setSelectedCollectionForSave,
    setNewCollectionName,
    setShowCreateCollection,
    
    // 액션 함수들
    handleGenerate,
    createNewCollection,
    handleSaveToCollection,
    handleParamChange,
    handleReset,
    handleDownload,
    handleLoadCollections
  };
}; 