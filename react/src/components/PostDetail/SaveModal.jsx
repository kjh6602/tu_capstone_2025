import React from 'react';

const SaveModal = ({
  showSaveModal,
  showSaveImageModal,
  showCreateCollection,
  newCollectionName,
  collections,
  paletteCollections,
  setShowSaveModal,
  setShowSaveImageModal,
  setShowCreateCollection,
  setNewCollectionName,
  saveImageToCollection,
  createNewCollection,
  saveImageToPaletteCollection
}) => {
  return (
    <>
      {/* 의류 이미지 저장 모달 */}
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
        }} onClick={() => setShowSaveModal(null)}>
          <div style={{
            backgroundColor: 'white',
            padding: '24px',
            borderRadius: '12px',
            minWidth: '300px',
            maxHeight: '70vh',
            overflow: 'auto',
            margin: '20px'
          }} onClick={(e) => e.stopPropagation()}>
            <h3>컬렉션 선택</h3>
            <p style={{ marginBottom: '16px', color: '#666' }}>
              이미지를 저장할 컬렉션을 선택하세요.
            </p>
            
            {/* 새 컬렉션 생성 버튼 */}
            <button 
              onClick={() => setShowCreateCollection(true)}
              style={{
                width: '100%',
                padding: '12px',
                marginBottom: '16px',
                backgroundColor: '#007bff',
                color: 'white',
                border: 'none',
                borderRadius: '8px',
                cursor: 'pointer'
              }}
            >
              새 컬렉션 만들기
            </button>

            {/* 새 컬렉션 생성 폼 */}
            {showCreateCollection && (
              <div style={{
                padding: '16px',
                backgroundColor: '#f8f9fa',
                borderRadius: '8px',
                marginBottom: '16px'
              }}>
                <h4 style={{ margin: '0 0 8px 0' }}>새 컬렉션 만들기</h4>
                <input
                  type="text"
                  placeholder="컬렉션 이름"
                  value={newCollectionName}
                  onChange={(e) => setNewCollectionName(e.target.value)}
                  style={{
                    width: '100%',
                    padding: '8px',
                    marginBottom: '12px',
                    border: '1px solid #ddd',
                    borderRadius: '4px'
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
                    생성 & 저장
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
    </>
  );
};

export default SaveModal; 