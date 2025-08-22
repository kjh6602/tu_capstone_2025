import React from 'react';
import styles from '../../styles/Mypage.module.css';

const TabNavigation = ({ activeTab, handleTabChange }) => {
  const tabs = [
    { key: 'posts', label: '내 글' },
    { key: 'likes', label: '좋아요 한 글' },
    { key: 'collections', label: '팔레트 컬렉션' },
    { key: 'clothing', label: '의상 컬렉션' }
  ];

  return (
    <div className={styles.tabs}>
      {tabs.map(tab => (
        <button
          key={tab.key}
          onClick={() => handleTabChange(tab.key)}
          className={`${styles.tabBtn} ${activeTab === tab.key ? styles.tabActive : ''}`}
        >
          {tab.label}
        </button>
      ))}
    </div>
  );
};

export default TabNavigation; 