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
  const [selectedCollection, setSelectedCollection] = useState('');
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

  // 컬렉션 생성
  const handleCreateCollection = async () => {
    if (!newCollectionName.trim()) {
      alert('컬렉션 이름을 입력하세요.');
      return;
    }
    
    try {
      await createCollection(newCollectionName);
      await handleLoadCollections();
      setNewCollectionName('');
      setShowCreateCollection(false);
      alert('컬렉션이 생성되었습니다.');
    } catch (err) {
      alert('컬렉션 생성 실패: ' + err.message);
    }
  };

  // 컬렉션에 저장
  const handleSaveToCollection = async () => {
    if (!images.output) {
      alert('저장할 이미지가 없습니다. 먼저 이미지를 생성하세요.');
      return;
    }

    let collectionId = selectedCollection;
    
    // 새 컬렉션 생성이 필요한 경우
    if (!collectionId && newCollectionName.trim()) {
      try {
        const newCollection = await createCollection(newCollectionName);
        collectionId = newCollection.id;
        await handleLoadCollections();
        setNewCollectionName('');
        setShowCreateCollection(false);
      } catch (err) {
        alert('컬렉션 생성 실패: ' + err.message);
        return;
      }
    }

    if (!collectionId) {
      alert('컬렉션을 선택하거나 새 컬렉션 이름을 입력하세요.');
      return;
    }

    setSaveLoading(true);
    const modelParams = convertParamsToModelRange(params);
    
    try {
      const data = await generateClothingImage({
        ...modelParams,
        save_to_collection: true,
        collection_id: collectionId
      });
      
      setSavedImageId(data.saved_image_id);
      alert('이미지가 컬렉션에 저장되었습니다!');
    } catch (err) {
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
    setSelectedCollection('');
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
    selectedCollection,
    newCollectionName,
    showCreateCollection,
    savedImageId,
    saveLoading,
    warnings,
    
    // 상태 설정 함수들
    setParams,
    setSelectedCollection,
    setNewCollectionName,
    setShowCreateCollection,
    
    // 액션 함수들
    handleGenerate,
    handleCreateCollection,
    handleSaveToCollection,
    handleParamChange,
    handleReset,
    handleDownload,
    handleLoadCollections
  };
}; 