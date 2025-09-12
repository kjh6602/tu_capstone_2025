import React, { useContext } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import axiosInstance from '../components/axiosInstance';
import { AuthContext } from '../contexts/AuthContext';

function Navbar() {
  const { isAuthenticated, username, nickname, logout } = useContext(AuthContext);
  const navigate = useNavigate();

  const handleLogout = () => {
    const refreshToken = localStorage.getItem('refresh_token');
    axiosInstance.post('/api/logout/', { refresh: refreshToken })
      .then(() => {
        logout();
        navigate('/');
      })
      .catch((error) => {
        console.error('로그아웃 오류:', error);
        logout();
        navigate('/');
      });
  };

  return (
    <nav style={styles.navbar}>
      <Link to="/" style={{...styles.logo, fontSize: '45px'}}>SynThread</Link>
      <div style={styles.navMenu}>
        {isAuthenticated ? (
          <>
            <Link to="/generate" style={{...styles.navLink, fontSize: '22px'}}>의류 생성</Link>
            <Link to="/coloring" style={{...styles.navLink, fontSize: '22px'}}>색상 변경</Link>
          </>
        ) : (
          <>
            <Link 
              to="/login" 
              state={{ from: { pathname: '/generate' } }}
              style={{...styles.navLink, fontSize: '22px'}}
            >
              의류 생성
            </Link>
            <Link 
              to="/login" 
              state={{ from: { pathname: '/coloring' } }}
              style={{...styles.navLink, fontSize: '22px'}}
            >
              색상 변경
            </Link>
          </>
        )}
        <Link to="/catalog" style={{...styles.navLink, fontSize: '22px'}}>카탈로그</Link>
        <Link to="/community" style={{...styles.navLink, fontSize: '22px'}}>커뮤니티</Link>
      </div>
      <div style={{ display: 'flex', alignItems: 'center' }}>
        {isAuthenticated && (
          <span style={{ marginRight: '18px', color: '#ff543e', fontWeight: 'bold', fontSize: '1.05rem' }}>
            {nickname ? nickname : username}님
          </span>
        )}
        {isAuthenticated ? (
          <>
            <Link to="/mypage" style={{ ...styles.loginButton, display: 'inline-block', marginRight: '14px' }}>마이페이지</Link>
            <button onClick={handleLogout} style={styles.loginButton}>로그아웃</button>
          </>
        ) : (
          <>
            <Link to="/login" style={styles.loginButton}>로그인</Link>
            <Link to="/signup" style={{ ...styles.loginButton, marginLeft: '14px', textDecoration: 'none' }}>회원가입</Link>
          </>
        )}
      </div>
    </nav>
  );
}

const styles = {
  navbar: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: '18px 48px',
    borderBottom: '1px solid #f5d8d8',
    background: '#fff',
    position: 'sticky',
    boxShadow: '0 2px 8px rgba(0, 0, 0, 0.1)',
    top: 0,
    zIndex: 1000,
  },
  logo: {
    fontFamily: "'Grand Hotel', cursive",
    fontSize: '2.4rem',
    color: '#ff543e',
    letterSpacing: '1px',
    fontWeight: 'bold',
    textDecoration: 'none',
    cursor: 'pointer',
    background: 'linear-gradient(90deg, #fd5, #ff543e 80%)',
    WebkitBackgroundClip: 'text',
    WebkitTextFillColor: 'transparent',
  },
  navMenu: {
    display: 'flex',
    gap: '36px',
  },
  navLink: {
    color: '#262626',
    textDecoration: 'none',
    fontWeight: '650',
    fontSize: '1.05rem',
    padding: '4px 0',
    borderBottom: '2px solid transparent',
    transition: 'border 0.2s',
    cursor: 'pointer',
  },
  loginButton: {
    display: 'inline-block',
    background: '#ff543e',
    color: '#fff',
    border: 'none',
    borderRadius: '8px',
    padding: '8px 22px',
    fontWeight: 'bold',
    fontSize: '1rem',
    cursor: 'pointer',
    boxShadow: '0 2px 8px rgba(253,85,62,0.08)',
    textDecoration: 'none',
    marginLeft: 0,
    marginRight: 0,
  },
};

export default Navbar;
