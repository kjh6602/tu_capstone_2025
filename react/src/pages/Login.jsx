import React, { useState, useContext } from "react";
import { useNavigate, Link, useLocation } from "react-router-dom";
import axiosInstance from "../components/axiosInstance";
import { AuthContext } from "../contexts/AuthContext";

function Login() {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const navigate = useNavigate();
  const location = useLocation();
  const { login } = useContext(AuthContext);
  
  // 로그인 후 이동할 페이지 (ProtectedRoute에서 전달된 이전 페이지)
  const from = location.state?.from?.pathname || "/";

  const handleSubmit = (e) => {
    e.preventDefault();
    axiosInstance.post('/api/token/', {
      username: username,
      password: password,
    })
      .then(response => {
        const { access, refresh } = response.data;
        localStorage.setItem('access_token', access);
        localStorage.setItem('refresh_token', refresh);

        // 사용자 정보 요청
        axiosInstance.get('/accounts/me/', {
          headers: {
            'Authorization': `Bearer ${access}`
          }
        }).then(userRes => {
          const { username, nickname } = userRes.data;
          // username, nickname을 Context에 저장
          localStorage.setItem('username', username);
          localStorage.setItem('nickname', nickname);
          login(access, refresh, username, nickname);
          // 로그인 후 원래 접근하려던 페이지로 이동
          navigate(from, { replace: true });
        }).catch(err => {
          alert("사용자 정보 불러오기에 실패했습니다.");
        });
      })
      .catch(error => {
        console.error("로그인 에러:", error);
        alert("로그인에 실패하였습니다. 입력 정보를 확인해 주세요.");
      });
  };

  return (
    <div style={{ padding: "20px", maxWidth: "400px", margin: "auto" }}>
      <h1>로그인</h1>
      <form onSubmit={handleSubmit}>
        <div>
          <label htmlFor="username">아이디</label>
          <input
            type="text"
            id="username"
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            required
            style={styles.input}
          />
        </div>
        <div style={styles.inputGroup}>
          <label htmlFor="password">비밀번호</label>
          <input
            type="password"
            id="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
            style={styles.input}
          />
        </div>
        <button type="submit" style={styles.button}>로그인</button>
      </form>
      <p style={styles.linkText}>
        아직 회원이 아니신가요? <Link to="/signup" style={styles.linkText}>회원가입</Link>
      </p>
    </div>
  );
}

const styles = {
  container: {
    padding: '20px',
    maxWidth: '400px',
    margin: 'auto'
  },
  form: {
    display: 'flex',
    flexDirection: 'column'
  },
  inputGroup: {
    marginBottom: '15px'
  },
  input: {
    width: '100%',
    padding: '8px',
    marginTop: '5px'
  },
  checkButton: {
    marginTop: '5px',
    padding: '6px 10px',
    backgroundColor: '#ff7733',
    color: '#fff',
    border: 'none',
    cursor: 'pointer',
    borderRadius: '4px',
    transition: 'background-color 0.2s',
  },
  button: {
    padding: '10px',
    backgroundColor: '#ff543e',
    color: '#fff',
    border: 'none',
    cursor: 'pointer',
    borderRadius: '4px',
    fontSize: '16px',
    fontWeight: 'bold',
    transition: 'background-color 0.2s',
  },
  linkText: {
    marginTop: '15px',
    textAlign: 'center'
  }
};

export default Login;
