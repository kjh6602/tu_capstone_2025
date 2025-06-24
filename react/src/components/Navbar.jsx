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
      <Link to="/" style={styles.logo}>SynThread</Link>
      <div style={styles.navMenu}>
        <Link to="/generate" style={styles.navLink}>의류 생성</Link>
        <Link to="/coloring" style={styles.navLink}>색상 변경</Link>
        <Link to="/catalog" style={styles.navLink}>카탈로그</Link>
        <Link to="/community" style={styles.navLink}>커뮤니티</Link>
      </div>
      <div style={{ display: 'flex', alignItems: 'center' }}>
        {isAuthenticated && (
          <span style={{ marginRight: '18px', color: '#ff543e', fontWeight: 'bold', fontSize: '1.05rem' }}>
            {nickname ? nickname : username}님
          </span>
        )}
        {isAuthenticated ? (
          <>
            <Link to="/mypage" style={{ ...styles.loginButton, marginRight: '14px', textDecoration: 'none', padding: '8px 22px' }}>마이페이지</Link>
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
    top: 0,
    zIndex: 10,
  },
  logo: {
    fontFamily: "'Grand Hotel', cursive",
    fontSize: '2.4rem',
    color: '#ff543e',
    letterSpacing: '1px',
    fontWeight: 'bold',
    textDecoration: 'none',
    cursor: 'pointer',
  },
  navMenu: {
    display: 'flex',
    gap: '36px',
  },
  navLink: {
    color: '#262626',
    textDecoration: 'none',
    fontWeight: '500',
    fontSize: '1.05rem',
    padding: '4px 0',
    borderBottom: '2px solid transparent',
    transition: 'border 0.2s',
    cursor: 'pointer',
  },
  loginButton: {
    background: 'linear-gradient(90deg,#fd5,#ff543e 80%)',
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
