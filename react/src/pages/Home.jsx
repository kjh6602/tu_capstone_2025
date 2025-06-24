import React, { useState } from 'react';


function Home() {
  // Hero 섹션 회전 상태
  const [heroContentRotation, setHeroContentRotation] = useState({ x: 0, y: 0 });
  const [heroImageRotation, setHeroImageRotation] = useState({ x: 0, y: 0 });
  // 주요 기능 카드별 회전 상태
  const [featureRotations, setFeatureRotations] = useState({});

  // Hero Content 마우스 이벤트
  const handleHeroContentMouseMove = (e) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    const centerX = rect.width / 2;
    const centerY = rect.height / 2;
    const rotateX = ((y - centerY) / centerY) * 10;
    const rotateY = ((x - centerX) / centerX) * 10;
    setHeroContentRotation({ x: -rotateX, y: rotateY });
  };
  const handleHeroContentMouseLeave = () => setHeroContentRotation({ x: 0, y: 0 });

  // Hero ImageBox 마우스 이벤트
  const handleHeroImageMouseMove = (e) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    const centerX = rect.width / 2;
    const centerY = rect.height / 2;
    const rotateX = ((y - centerY) / centerY) * 10;
    const rotateY = ((x - centerX) / centerX) * 10;
    setHeroImageRotation({ x: -rotateX, y: rotateY });
  };
  const handleHeroImageMouseLeave = () => setHeroImageRotation({ x: 0, y: 0 });

  // Feature Card 마우스 이벤트
  const handleFeatureMouseMove = (e, id) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    const centerX = rect.width / 2;
    const centerY = rect.height / 2;
    const rotateX = ((y - centerY) / centerY) * 10;
    const rotateY = ((x - centerX) / centerX) * 10;
    setFeatureRotations((prev) => ({ ...prev, [id]: { x: -rotateX, y: rotateY } }));
  };
  const handleFeatureMouseLeave = (id) => {
    setFeatureRotations((prev) => ({ ...prev, [id]: { x: 0, y: 0 } }));
  };

  return (
    <div style={styles.background}>

      {/* Hero 섹션 */}
      <section style={styles.heroSection}>
        <div
          style={{
            ...styles.heroContent,
            transform: `perspective(600px) rotateX(${heroContentRotation.x}deg) rotateY(${heroContentRotation.y}deg)`,
            transition: 'transform 0.1s ease-out',
          }}
          onMouseMove={handleHeroContentMouseMove}
          onMouseLeave={handleHeroContentMouseLeave}
        >
          <h1 style={styles.heroTitle}>
            <span style={styles.highlight}>AI 패션</span>의 미래를 경험하세요
          </h1>
          <p style={styles.heroSubtitle}>
            두 개의 옷 이미지를 합성하고, 색상을 자유롭게 바꾸며<br />
            나만의 스타일을 만들어보세요.<br />
            <span style={{ color: '#ff543e', fontWeight: 'bold' }}>SynThread</span>에서 새로운 패션 커뮤니티와 함께!
          </p>
        </div>
        <div
          style={{
            ...styles.heroImageBox,
            transform: `perspective(600px) rotateX(${heroImageRotation.x}deg) rotateY(${heroImageRotation.y}deg)`,
            transition: 'transform 0.1s ease-out',
          }}
          onMouseMove={handleHeroImageMouseMove}
          onMouseLeave={handleHeroImageMouseLeave}
        >
          <img
            src="https://plus.unsplash.com/premium_photo-1675799768509-54dd9304af1f?w=1000&auto=format&fit=crop&q=60&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxzZWFyY2h8MXx8dGhyZWFkfGVufDB8fDB8fHww"
            alt="AI Fashion Example"
            style={styles.heroImage}
          />
          <img
            src="https://images.unsplash.com/photo-1518732836484-bd257665c9d1?w=1000&auto=format&fit=crop&q=60&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxzZWFyY2h8MTZ8fHRocmVhZHxlbnwwfHwwfHx8MA%3D%3D"
            alt="AI Fashion Example 2"
            style={{ ...styles.heroImage, marginLeft: '-40px', zIndex: 0, opacity: 0.75 }}
          />
        </div>
      </section>

      {/* 주요 기능 섹션 */}
      <section style={styles.featuresSection}>
        {[
          { id: 'ai-combine', icon: 'https://cdn-icons-png.flaticon.com/512/1828/1828919.png', title: 'AI 의상 이미지 합성', desc: '두 장의 옷 이미지를 업로드하면\nAI가 새로운 스타일로 합성해 드려요.' },
          { id: 'color-tool', icon: 'data:image/png;base64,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', title: '색상 추출 & 수정', desc: '이미지에서 색상을 추출하고\n원하는 컬러로 자유롭게 변경해보세요.' },
          { id: 'blog', icon: 'https://cdn-icons-png.flaticon.com/512/1380/1380338.png', title: '블로그 & 커뮤니티', desc: '나만의 스타일, 합성 결과, 컬러 팔레트 등\n다양한 패션 이야기를 공유하세요.' },
        ].map(({ id, icon, title, desc }) => (
          <div
            key={id}
            id={id}
            style={{
              ...styles.featureCard,
              transform: featureRotations[id]
                ? `perspective(600px) rotateX(${featureRotations[id].x}deg) rotateY(${featureRotations[id].y}deg)`
                : 'none',
              transition: 'transform 0.1s ease-out',
            }}
            onMouseMove={(e) => handleFeatureMouseMove(e, id)}
            onMouseLeave={() => handleFeatureMouseLeave(id)}
          >
            <img src={icon} alt={title} style={styles.featureIcon} />
            <h3 style={styles.featureTitle}>{title}</h3>
            <p style={styles.featureDesc}>{desc.split('\n').map((line, i) => <React.Fragment key={i}>{line}<br /></React.Fragment>)}</p>
          </div>
        ))}
      </section>

      
      {/* 푸터 */}
      <footer style={styles.footer}>
        <span style={{ color: '#8e8e8e' }}>© 2025 SynThread. All rights reserved.</span>
      </footer>
    </div>
  );
}

const styles = {
  background: {
    minHeight: '100vh',
    background: 'linear-gradient(120deg, #fffbe6 0%, #ffe7e7 100%)',
    fontFamily: 'Segoe UI, Arial, sans-serif',
    paddingTop: '100px', //상단바와 콘텐츠 사이 간격
  },
  
  logo: {
    fontFamily: "'Grand Hotel', cursive",
    fontSize: '2.4rem',
    color: '#ff543e',
    letterSpacing: '1px',
    fontWeight: 'bold',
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
  },
  heroSection: {
    display: 'flex',
    justifyContent: 'center',
    alignItems: 'center',
    gap: '56px',
    margin: '0px 0 32px 0',
    padding: '0 48px',
    flexWrap: 'wrap',
  },
  heroContent: {
    maxWidth: '1000px',
    background: '#fff',
    borderRadius: '18px',
    boxShadow: '0 4px 24px rgba(255,84,62,0.08)',
    padding: '48px 36px',
    textAlign: 'left',
    border: '1px solid #ffd6c2',
  },
  heroTitle: {
    fontSize: '2.2rem',
    marginBottom: '18px',
    color: '#262626',
    fontWeight: 'bold',
    lineHeight: 1.3,
  },
  highlight: {
    color: '#ff543e',
    background: 'linear-gradient(90deg,#fd5,#ff543e 80%)',
    WebkitBackgroundClip: 'text',
    WebkitTextFillColor: 'transparent',
    fontWeight: 'bold',
  },
  heroSubtitle: {
    fontSize: '1.15rem',
    color: '#8e8e8e',
    marginBottom: '32px',
    lineHeight: 1.7,
  },
  ctaButton: {
    background: 'linear-gradient(90deg,#fd5,#ff543e 80%)',
    color: '#fff',
    border: 'none',
    borderRadius: '8px',
    padding: '12px 36px',
    fontWeight: 'bold',
    fontSize: '1.15rem',
    cursor: 'pointer',
    boxShadow: '0 2px 8px rgba(253,85,62,0.12)',
    transition: 'background 0.2s',
  },
  heroImageBox: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    minWidth: '360px',
    position: 'relative',
  },
  heroImage: {
    width: '200px',
    height: '320px',
    borderRadius: '22px',
    border: '3px solid #fff2e0',
    background: '#fff',
    objectFit: 'cover',
    boxShadow: '0 6px 28px rgba(255,84,62,0.12)',
    zIndex: 1,
  },
  featuresSection: {
    display: 'flex',
    justifyContent: 'center',
    gap: '40px',
    margin: '60px 0 0 0',
    flexWrap: 'wrap',
  },
  featureCard: {
    background: '#fff',
    borderRadius: '16px',
    boxShadow: '0 2px 8px rgba(255,84,62,0.07)',
    padding: '36px 32px',
    minWidth: '260px',
    textAlign: 'center',
    border: '1px solid #ffe2b9',
    marginBottom: '24px',
    transition: 'transform 0.15s',
  },
  featureIcon: {
    width: '48px',
    height: '48px',
    marginBottom: '14px',
  },
  featureTitle: {
    fontSize: '1.25rem',
    color: '#ff543e',
    fontWeight: 'bold',
    marginBottom: '10px',
  },
  featureDesc: {
    fontSize: '1.05rem',
    color: '#8e8e8e',
    lineHeight: 1.6,
  },
  blogSection: {
    margin: '70px auto 0 auto',
    maxWidth: '860px',
    padding: '0 24px',
  },
  blogTitle: {
    fontSize: '1.5rem',
    fontWeight: 'bold',
    color: '#262626',
    marginBottom: '22px',
  },
  blogList: {
    display: 'flex',
    gap: '32px',
    flexWrap: 'wrap',
    marginBottom: '12px',
  },
  blogCard: {
    display: 'flex',
    gap: '18px',
    background: '#fff',
    borderRadius: '12px',
    boxShadow: '0 2px 8px rgba(255,84,62,0.05)',
    padding: '18px 18px',
    minWidth: '320px',
    alignItems: 'flex-start',
    border: '1px solid #ffe2b9',
  },
  blogImage: {
    width: '80px',
    height: '80px',
    borderRadius: '10px',
    objectFit: 'cover',
    border: '2px solid #fffbe6',
  },
  blogCardTitle: {
    fontSize: '1.08rem',
    fontWeight: 'bold',
    color: '#ff543e',
    marginBottom: '6px',
    marginTop: '3px',
  },
  blogCardDesc: {
    fontSize: '0.97rem',
    color: '#888',
    lineHeight: 1.5,
  },
  moreLink: {
    display: 'inline-block',
    marginTop: '18px',
    color: '#ff543e',
    fontWeight: 'bold',
    textDecoration: 'none',
    fontSize: '1.05rem',
  },
  footer: {
    marginTop: '80px',
    padding: '32px 0 24px 0',
    textAlign: 'center',
    background: 'transparent',
    fontSize: '1rem',
  },
};

export default Home;
