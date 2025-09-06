import axios from "axios";

// 배포 환경: Nginx를 통한 API 접근
const BASE_URL = window.location.origin; // 현재 도메인 자동 감지 (http://localhost)
const API_URL = `${BASE_URL}/api/posts/`;  // Nginx 프록시를 통한 API 접근

const api = axios.create({
  baseURL: `${BASE_URL}/api/posts/`,
  headers: {
    "Content-Type": "application/json",
  },
});

export default api;