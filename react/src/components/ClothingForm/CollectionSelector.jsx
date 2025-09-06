import React from 'react';

const CollectionSelector = ({ 
  collections, 
  selectedCollection, 
  setSelectedCollection,
  newCollectionName,
  setNewCollectionName,
  showCreateCollection,
  setShowCreateCollection,
  onSave,
  onCreateCollection,
  saveLoading,
  savedImageId
}) => {
  return (
    <div style={{ 
      padding: '15px', 
      backgroundColor: '#f0f8ff', 
      borderRadius: '8px', 
      marginBottom: '20px' 
    }}>
      <h4 style={{ margin: '0 0 15px 0', color: '#1976d2' }}>💾 컬렉션에 저장</h4>
      
      <div style={{ marginBottom: '10px' }}>
        <label style={{ display: 'block', marginBottom: '5px', fontWeight: 'bold' }}>
          컬렉션 선택:
        </label>
        <select 
          value={selectedCollection} 
          onChange={(e) => setSelectedCollection(e.target.value)}
          style={{ 
            width: '100%', 
            padding: '8px', 
            borderRadius: '4px', 
            border: '1px solid #ddd' 
          }}
        >
          <option value="">컬렉션을 선택하세요</option        >
          {Array.isArray(collections) && collections.map(collection => (
            <option key={collection.id} value={collection.id}>
              {collection.name}
            </option>
          ))}
        </select>
      </div>

      <div style={{ textAlign: 'center', margin: '10px 0' }}>
        <span style={{ color: '#666' }}>또는</span>
      </div>

      <div style={{ marginBottom: '15px' }}>
        <button 
          onClick={() => setShowCreateCollection(!showCreateCollection)}
          style={{ 
            width: '100%', 
            padding: '8px', 
            backgroundColor: '#28a745', 
            color: 'white', 
            border: 'none', 
            borderRadius: '4px' 
          }}
        >
          {showCreateCollection ? '새 컬렉션 취소' : '새 컬렉션 만들기'}
        </button>
      </div>

      {showCreateCollection && (
        <div style={{ marginBottom: '10px' }}>
          <input
            type="text"
            placeholder="새 컬렉션 이름"
            value={newCollectionName}
            onChange={(e) => setNewCollectionName(e.target.value)}
            style={{ 
              width: '100%', 
              padding: '8px', 
              borderRadius: '4px', 
              border: '1px solid #ddd', 
              marginBottom: '5px' 
            }}
          />
          <button 
            onClick={onCreateCollection}
            style={{ 
              width: '100%', 
              padding: '8px', 
              backgroundColor: '#28a745', 
              color: 'white', 
              border: 'none', 
              borderRadius: '4px' 
            }}
          >
            컬렉션 생성
          </button>
        </div>
      )}

      <button 
        onClick={onSave} 
        disabled={saveLoading || (!selectedCollection && !newCollectionName)}
        style={{ 
          width: '100%', 
          padding: '10px', 
          backgroundColor: '#28a745', 
          color: 'white', 
          border: 'none', 
          borderRadius: '4px',
          opacity: (!selectedCollection && !newCollectionName) ? 0.5 : 1
        }}
      >
        {saveLoading ? '저장 중...' : '생성 & 저장'}
      </button>

      {savedImageId && (
        <div style={{ 
          marginTop: 8, 
          padding: '8px', 
          backgroundColor: '#d4edda', 
          color: '#155724', 
          borderRadius: '4px', 
          fontSize: '12px' 
        }}>
          ✅ 이미지가 성공적으로 저장되었습니다! (ID: {savedImageId})
        </div>
      )}
    </div>
  );
};

export default CollectionSelector; 