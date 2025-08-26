import React from 'react';
import ReactDOM from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import App from './App';
import { AuthProvider } from './contexts/AuthContext';
import './index.css';

const isDevelopment = import.meta.env.DEV;

ReactDOM.createRoot(document.getElementById('root')).render(
  isDevelopment ? (
    // 개발 환경에서는 StrictMode 비활성화 (조회수 중복 증가 방지)
    <BrowserRouter>
      <AuthProvider>
        <App />
      </AuthProvider>
    </BrowserRouter>
  ) : (
    // 프로덕션에서는 StrictMode 활성화
    <React.StrictMode>
      <BrowserRouter>
        <AuthProvider>
          <App />
        </AuthProvider>
      </BrowserRouter>
    </React.StrictMode>
  )
);
