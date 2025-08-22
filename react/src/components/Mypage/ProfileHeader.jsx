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
      <div>
        <h2>{user?.username || '사용자'}</h2>
        <p>{user?.email}</p>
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