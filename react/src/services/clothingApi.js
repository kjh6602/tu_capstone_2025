import axios from '../components/axiosInstance';

// 이미지 생성 API
export const generateClothingImage = async (modelParams) => {
  const response = await axios.post('/generator/generate/', modelParams);
  return response.data;
};

// 컬렉션 목록 로드 API
export const loadCollections = async () => {
  const response = await axios.get('/generator/collections/');
  return response.data;
};

// 새 컬렉션 생성 API
export const createCollection = async (name) => {
  const response = await axios.post('/generator/collections/', { name });
  return response.data;
};

// 이미지를 컬렉션에 저장 API
export const saveImageToCollection = async (imageId, collectionId) => {
  const response = await axios.post('/generator/save-image/', {
    image_id: imageId,
    collection_id: collectionId
  });
  return response.data;
}; 