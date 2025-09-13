import React from 'react';
import dayjs from 'dayjs';
import relativeTime from 'dayjs/plugin/relativeTime';
import styles from '../../styles/ClothingCollectionDetail.module.css';

dayjs.extend(relativeTime);

export default function CollectionHeader({ 
  collection, 
  editingCollection, 
  collectionForm, 
  setCollectionForm, 
  saving,
  toggleEditMode, 
  saveCollection, 
  deleteCollection, 
  goBack 
}) {
  if (!collection) return null;

  return (
    <div className={styles.header}>
      <div className={styles.headerTop}>
        <button className={styles.backButton} onClick={goBack}>
          ← 뒤로가기
        </button>
        <div className={styles.headerActions}>
          {editingCollection ? (
            <div className={styles.editActions}>
              <button 
                className={styles.saveButton} 
                onClick={saveCollection}
                disabled={saving}
              >
                {saving ? '저장 중...' : '저장'}
              </button>
              <button 
                className={styles.cancelButton} 
                onClick={toggleEditMode}
                disabled={saving}
              >
                취소
              </button>
            </div>
          ) : (
            <div className={styles.viewActions}>
              <button className={styles.editButton} onClick={toggleEditMode}>
                수정
              </button>
              <button className={styles.deleteButton} onClick={deleteCollection}>
                삭제
              </button>
            </div>
          )}
        </div>
      </div>

      <div className={styles.collectionInfo}>
        {editingCollection ? (
          <div className={styles.editForm}>
            <input
              type="text"
              value={collectionForm.name}
              onChange={(e) => setCollectionForm(prev => ({ ...prev, name: e.target.value }))}
              className={styles.nameInput}
              placeholder="컬렉션 이름"
            />
            <label className={styles.publicLabel}>
              <input
                type="checkbox"
                checked={collectionForm.is_public}
                onChange={(e) => setCollectionForm(prev => ({ ...prev, is_public: e.target.checked }))}
              />
              공개 컬렉션으로 설정
            </label>
          </div>
        ) : (
          <div className={styles.viewInfo}>
            <h1 className={styles.collectionName}>{collection.name}</h1>
            <div className={styles.collectionMeta}>
              <span className={styles.imageCount}>
                총 {collection.items?.length || 0}개 이미지
              </span>
              <span className={styles.createdDate}>
                생성일: {dayjs(collection.created_at).format('YYYY년 MM월 DD일')}
              </span>
              <span className={styles.visibility}>
                {collection.is_public ? '공개' : '비공개'}
              </span>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
