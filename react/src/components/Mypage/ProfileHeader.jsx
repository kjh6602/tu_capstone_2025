import React from 'react';
import styles from '../../styles/Mypage.module.css';
import { getAvatarUrl, handleImageError } from '../../utils/imageUtils';

const ProfileHeader = ({ 
  user, 
  uploading, 
  handleAvatarUpload, 
  handleEditProfile
}) => {
  return (
    <div className={styles.profileHeader}>
      <div className={styles.avatarContainer}>
        <img 
          src={getAvatarUrl(user?.avatar)}
          alt="프로필"
          className={styles.avatar}
          onClick={() => document.getElementById('avatar-input').click()}
          onError={(e) => handleImageError(e, '/default-avatar.svg')}
        />
        <div 
          className={styles.cameraIcon}
          onClick={() => document.getElementById('avatar-input').click()}
        >
          📷
        </div>
        {uploading && (
          <div className={styles.uploadingOverlay}>
            <div className={styles.spinner}></div>
          </div>
        )}
        <input
          id="avatar-input"
          type="file"
          accept="image/*"
          onChange={handleAvatarUpload}
          style={{ display: 'none' }}
        />
      </div>
      <div style={{ flex: 1 }}>
        <h2 style={{ 
          margin: '0 0 10px 0', 
          fontSize: '24px', 
          fontWeight: '600', 
          color: '#212529' 
        }}>
          {user?.nickname || '닉네임 없음'}
        </h2>
        <div style={{ marginBottom: '20px' }}>
          <p style={{ 
            margin: '8px 0', 
            color: '#6c757d', 
            fontSize: '15px',
            textAlign: 'left'
          }}>
            {user?.email || '이메일 없음'}
          </p>
        </div>
        <button 
          onClick={handleEditProfile}
          className={styles.editProfileBtn}
        >
          프로필 수정
        </button>
      </div>
    </div>
  );
};

export default ProfileHeader; 