// src/pages/ProfileEdit.jsx
import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import axiosInstance from '../components/axiosInstance';

export default function ProfileEdit() {
  const navigate = useNavigate();
  const [form, setForm] = useState({ nickname: '', tell: '' });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // 1) 마운트 직후 내 프로필 불러오기
  useEffect(() => {
    axiosInstance
      .get('/accounts/me/')  // 백엔드에서 GET을 허용해야 합니다.
      .then(res => {
        setForm({
          nickname: res.data.nickname || '',
          tell: res.data.tell || '',
        });
      })
      .catch(err => {
        console.error('프로필 불러오기 실패', err);
        setError('프로필을 불러오는 중 오류가 발생했습니다.');
      })
      .finally(() => setLoading(false));
  }, []);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm(prev => ({ ...prev, [name]: value }));
  };

  // 2) 폼 제출 시 PUT 로 업데이트 (PATCH → PUT으로 수정)
  const handleSubmit = (e) => {
    e.preventDefault();
    setError(null);
    axiosInstance
      .put('/accounts/me/', form)  // 여기서 put으로 바꿔야 뷰가 허용하는 메서드와 일치합니다.
      .then(() => {
        alert('프로필이 성공적으로 수정되었습니다.');
        navigate('/mypage');
      })
      .catch(err => {
        console.error('프로필 수정 실패', err.response || err);
        setError('수정 중 오류가 발생했습니다.');
      });
  };

  if (loading) return <div style={{ padding: '2rem' }}>로딩 중…</div>;

  return (
    <div style={{ padding: '2rem', maxWidth: '400px', margin: '0 auto' }}>
      <h2>프로필 편집</h2>
      {error && <p style={{ color: 'red' }}>{error}</p>}
      <form onSubmit={handleSubmit}>
        <div style={{ marginBottom: '1rem' }}>
          <label>
            닉네임
            <input
              type="text"
              name="nickname"
              value={form.nickname}
              onChange={handleChange}
              style={{ width: '100%', padding: '0.5rem', marginTop: '0.25rem' }}
            />
          </label>
        </div>
        <div style={{ marginBottom: '1rem' }}>
          <label>
            연락처
            <input
              type="text"
              name="tell"
              value={form.tell}
              onChange={handleChange}
              style={{ width: '100%', padding: '0.5rem', marginTop: '0.25rem' }}
            />
          </label>
        </div>
        <div style={{ display: 'flex', gap: '1rem' }}>
          <button
            type="submit"
            style={{
              flex: 1,
              padding: '0.75rem',
              background: '#4CAF50',
              color: '#fff',
              border: 'none',
              borderRadius: '4px',
              cursor: 'pointer'
            }}
          >
            저장
          </button>
          <button
            type="button"
            onClick={() => navigate(-1)}
            style={{
              flex: 1,
              padding: '0.75rem',
              background: '#ccc',
              border: 'none',
              borderRadius: '4px',
              cursor: 'pointer'
            }}
          >
            취소
          </button>
        </div>
      </form>
    </div>
  );
}
