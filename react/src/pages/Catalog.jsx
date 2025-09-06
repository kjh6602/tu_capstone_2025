import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from "react-router-dom";
import axiosInstance from "../components/axiosInstance";
import dayjs from 'dayjs';
import relativeTime from 'dayjs/plugin/relativeTime';

dayjs.extend(relativeTime);

const App = () => {
  const [palettes, setPalettes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('new'); // 기본 필터: new (최신순)

  // 백엔드 API 호출 함수: 필터에 따라 쿼리 파라미터 전달
  const fetchPalettes = (filterValue) => {
    setLoading(true);
    let params = {};
    const token = localStorage.getItem("access_token");
    if (filterValue === 'new') {
      params.ordering = '-created';
    } else if (filterValue === 'popular') {
      params.ordering = '-like';
    } else if (filterValue === 'mypalette') {
      if (token) {
        params.ordering = '-mypalette';
      }
    } else if (filterValue === 'collection') {
      if (token) {
        params.ordering = '-collection';
      }
    }
    axiosInstance.get('/palette/api/read/', { params })
      .then(response => {
        setPalettes(Array.isArray(response.data) ? response.data : []);
        setLoading(false);
      })
      .catch(error => {
        console.error('팔레트 데이터를 불러오는 중 에러 발생:', error);
        setLoading(false);
      });
  };

  // 필터 변경 시 데이터 재호출
  useEffect(() => {
    fetchPalettes(filter);
  }, [filter]);

  return (
    <div>
      <style>{`
        body {
          margin: 0;
          font-family: Arial, sans-serif;
          background-color: #f9f9f9;
        }
        /* 오른쪽 사이드바 스타일 */
        .sidebar {
          position: fixed;
          top: 60px;
          right: 0;
          bottom: 0;
          width: 250px;
          height: calc(100% - 60px);
          background-color: #fff;
          border-left: 1.5px solid rgba(230, 230, 230, 0.3);
          padding: 2rem 1.2rem;
          box-sizing: border-box;
          z-index: 100;
          overflow-y: auto;
          min-height: 100vh;
          font-family: 'Segoe UI', Arial, sans-serif;
          box-shadow: -2px 0 8px rgba(0,0,0,0.05);
        }
        .sidebar .buttons {
          display: flex;
          flex-direction: column;
          gap: 0.75rem;
          margin-top: 1rem;
        }
        .sidebar button {
          padding: 0.75rem 1rem;
          border: none;
          background-color: #666;
          color: #ffffff;
          border-radius: 6px;
          cursor: pointer;
          width: 100%;
          transition: background-color 0.2s;
          font-weight: 500;
          font-size: 0.95rem;
          box-shadow: 0 1px 3px rgba(0,0,0,0.08);
        }
        .sidebar button:hover {
          background-color: #ffaa77;
        }
        .sidebar button.active {
          background-color: #ff9966;
          color: #ffffff;
          box-shadow: 0 1px 3px rgba(255,153,102,0.3);
        }
        .sidebar button.add-button {
          margin-top: 1.5rem;
          background-color: #ff543e;
          font-weight: 600;
          padding: 0.85rem 1rem;
          box-shadow: 0 2px 4px rgba(255,84,62,0.08);
        }
        .sidebar button.add-button:hover {
          background-color: #e64833;
        }
        /* 메인 콘텐츠 영역 스타일 */
        .main-content {
          margin-top: 60px;
          margin-right: 270px;
          padding: 1rem;
        }
        /* 팔레트 카드 그리드: 한 줄에 5개 */
        .palette-grid {
          display: grid;
          grid-template-columns: repeat(5, minmax(240px, 1fr));
          row-gap: 1.5rem;
          column-gap: 0.3rem;
          padding: 1rem;
          justify-items: center;
        }
        /* 카드 스타일 */
        .palette-card {
          width: 240px;
          background-color: #fff;
          border: 1px solid rgba(230, 230, 230, 0.2);
          border-radius: 12px;
          overflow: hidden;
          transition: transform 0.2s;
          display: flex;
          flex-direction: column;
          cursor: pointer;
          box-shadow: 0 2px 6px rgba(0,0,0,0.06);
        }
        .palette-card:hover {
          transform: scale(1.02);
          box-shadow: 0 4px 12px rgba(0,0,0,0.12);
        }
        /* 색상 블록 영역: 수직 나열 */
        .palette-colors {
          display: flex;
          flex-direction: column;
          width: 100%;
        }
        .palette-color {
          width: 100%;
          height: 55px;
          position: relative;
        }
        .palette-color:hover::after {
          content: attr(data-color);
          position: absolute;
          top: 50%;
          left: 50%;
          transform: translate(-50%, -50%);
          background-color: rgba(0,0,0,0.7);
          color: #fff;
          padding: 6px 10px;
          border-radius: 6px;
          font-size: 12px;
          white-space: nowrap;
          z-index: 1;
          font-weight: 500;
        }
        /* 카드 푸터 영역 */
        .palette-footer {
          display: flex;
          align-items: center;
          padding: 0.7rem 0.8rem;
          background-color: #fafafa;
          border-bottom-left-radius: 12px;
          border-bottom-right-radius: 12px;
          border-top: 1px solid rgba(230, 230, 230, 0.2);
        }
        .like-button {
          background: none;
          border: none;
          cursor: pointer;
          padding: 0;
        }
        .like-count {
          font-size: 0.8rem;
          color: #333;
          margin-left: 0.1rem;
        }
        .upload-date {
          font-size: 0.8rem;
          color: #333;
          margin-left: auto;
        }
        .no-data {
          padding: 2rem;
          text-align: center;
          font-size: 1.2rem;
          color: #666;
        }
      `}</style>
      {/* 오른쪽 사이드바 */}
      <div className="sidebar">
        <div className="buttons">
          <button className={filter === 'new' ? 'active' : ''} onClick={() => setFilter('new')}>
            New
          </button>
          <button className={filter === 'mypalette' ? 'active' : ''} onClick={() => setFilter('mypalette')}>
            My Palette
          </button>
          <button className={filter === 'collection' ? 'active' : ''} onClick={() => setFilter('collection')}>
            My Likes
          </button>
          <button className={filter === 'popular' ? 'active' : ''} onClick={() => setFilter('popular')}>
            Popular
          </button>
          <Link to="/catalog/create">
            <button className="add-button">Add</button>
          </Link>
        </div>
      </div>
      {/* 메인 콘텐츠 영역 */}
      <div className="main-content">
        {loading ? (
          <div>팔레트를 불러오는 중...</div>
        ) : (
          <>
            {palettes.length === 0 ? (
              <div className="no-data">현재 저장된 팔레트가 없습니다.</div>
            ) : (
              <div className="palette-grid">
                {Array.isArray(palettes) && palettes.map(palette => (
                  <PaletteWithFooter
                    key={palette.id}
                    id={palette.id}
                    colors={[palette.color1, palette.color2, palette.color3, palette.color4]}
                    like={palette.like_count}
                    liked={palette.liked}
                    created={palette.created}
                  />
                ))}
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
};

const PaletteWithFooter = ({ id, colors, like, liked, created }) => {
  const navigate = useNavigate();
  const [likeCount, setLikeCount] = useState(like);
  const [localLiked, setLocalLiked] = useState(liked);
  const [refresh, setRefresh] = useState(0);

  useEffect(() => {
    axiosInstance
      .get('/palette/api/like/', { params: { id: id } })
      .then(response => {
        setLikeCount(response.data.like);
      })
      .catch(error => console.error("Error fetching like:", error));
  }, [id, refresh]);

  const handleLike = (e) => {
    e.stopPropagation();
    if (!localLiked) {
      axiosInstance
        .post('/palette/api/like/', { id: id })
        .then(response => {
          console.log("Like updated response:", response.data);
          setLocalLiked(true);
          setRefresh(prev => prev + 1);
        })
        .catch(error => console.error("Error updating like:", error));
    } else {
      axiosInstance
        .delete('/palette/api/like/', { data: { id: id } })
        .then(response => {
          console.log("Like updated response:", response.data);
          setLocalLiked(false);
          setRefresh(prev => prev + 1);
        })
        .catch(error => console.error("Error deleting like:", error));
    }
  };

  const handleCardClick = () => {
    navigate(`/palette/${id}`);
  };

  const formattedDate = dayjs(created).fromNow();

  return (
    <div className="palette-card" onClick={handleCardClick}>
      <div className="palette-colors">
        {Array.isArray(colors) && colors.map((color, idx) => (
          <div
            key={`${color}-${idx}`}
            className="palette-color"
            data-color={color}
            style={{ backgroundColor: color }}
          />
        ))}
      </div>
      <div className="palette-footer">
        <div style={{ display: 'flex', alignItems: 'center', gap: '2px' }}>
          <button className="like-button" onClick={handleLike} style={{ padding: 0 }}>
            {localLiked ? (
              <i className="ri-heart-fill" style={{ color: 'black' }}></i>
            ) : (
              <i className="ri-heart-line"></i>
            )}
          </button>
          <span className="like-count" style={{ fontSize: '0.8rem' }}>{likeCount}</span>
        </div>
        <span className="upload-date" style={{ fontSize: '0.8rem', marginLeft: 'auto' }}>
          {formattedDate}
        </span>
      </div>
    </div>
  );
};

export default App;
