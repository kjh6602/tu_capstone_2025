import React from 'react';

function Home() {
  return (
    <div style={styles.background}>
      {/* 상단 네비게이션 바 */}
      <nav style={styles.navbar}>
        <span style={styles.logo}>SynThread</span>
        {/* <button style={styles.loginButton}>로그인</button> */}
      </nav>

      {/* 메인 컨테이너 */}
      <div style={styles.mainContainer}>
        <div style={styles.contentBox}>
          <h1 style={styles.title}>패션 웹사이트에 오신 것을 환영합니다</h1>
          <p style={styles.subtitle}>
            최신 인공지능 기술로 나만의 의류 이미지를 만들고,
            스타일을 공유하세요.
          </p>
          <button style={styles.ctaButton}>지금 시작하기</button>
        </div>
      </div>
    </div>
  );
}

const styles = {
  background: {
    minHeight: '100vh',
    background: '#fafafa',
    fontFamily: 'Segoe UI, Arial, sans-serif',
  },
  navbar: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: '18px 32px',
    borderBottom: '1px solid #dbdbdb',
    marginTop: '48px',
    background: '#fff',
  },
  logo: {
    fontFamily: "'Grand Hotel', cursive",
    fontSize: '2.4rem',
    color: '#262626',
    letterSpacing: '1px',
  },
  loginButton: {
    background: '#0095f6',
    color: '#fff',
    border: 'none',
    borderRadius: '8px',
    padding: '8px 18px',
    fontWeight: 'bold',
    fontSize: '1rem',
    cursor: 'pointer',
    marginTop: '88px',

  },
  mainContainer: {
    display: 'flex',
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: '48px',
    gap: '56px',
    
  },
  sideImage: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatar: {
    width: '240px',
    height: '240px',
    borderRadius: '32px',
    border: '4px solid #dbdbdb',
    background: '#fff',
    objectFit: 'cover',
    boxShadow: '0 4px 24px rgba(0,0,0,0.07)',
  },
  contentBox: {
    background: '#fff',
    borderRadius: '16px',
    boxShadow: '0 2px 8px rgba(0,0,0,0.04)',
    padding: '40px 32px',
    minWidth: '340px',
    textAlign: 'center',
    border: '1px solid #dbdbdb',
  },
  title: {
    fontSize: '1.7rem',
    marginBottom: '18px',
    color: '#262626',
    fontWeight: 'bold',
  },
  subtitle: {
    fontSize: '1.1rem',
    color: '#8e8e8e',
    marginBottom: '28px',
    lineHeight: 1.6,
  },
  ctaButton: {
    background: 'linear-gradient(90deg,#fd5,#ff543e 80%)',
    color: '#fff',
    border: 'none',
    borderRadius: '8px',
    padding: '10px 32px',
    fontWeight: 'bold',
    fontSize: '1.1rem',
    cursor: 'pointer',
    boxShadow: '0 2px 8px rgba(253,85,62,0.08)',
  },
};

export default Home;