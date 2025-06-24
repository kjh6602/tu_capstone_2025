import React, { createContext, useState } from 'react';

export const AuthContext = createContext();

export function AuthProvider({ children }) {
  const [isAuthenticated, setIsAuthenticated] = useState(!!localStorage.getItem('access_token'));
  const [username, setUsername] = useState(localStorage.getItem('username') || '');
  const [nickname, setNickname] = useState(localStorage.getItem('nickname') || '');

  // login 함수에 username, nickname 인자 추가
  const login = (access, refresh, username, nickname) => {
    localStorage.setItem('access_token', access);
    localStorage.setItem('refresh_token', refresh);
    localStorage.setItem('username', username);
    localStorage.setItem('nickname', nickname);
    setIsAuthenticated(true);
    setUsername(username);
    setNickname(nickname);
  };

  const logout = () => {
    localStorage.removeItem('access_token');
    localStorage.removeItem('refresh_token');
    localStorage.removeItem('username');
    localStorage.removeItem('nickname');
    setIsAuthenticated(false);
    setUsername('');
    setNickname('');
  };

  const updateNickname = (newNickname) => {
    setNickname(newNickname);
    localStorage.setItem('nickname', newNickname);
  };

  return (
    <AuthContext.Provider value={{ isAuthenticated, username, nickname, login, logout, updateNickname }}>
      {children}
    </AuthContext.Provider>
  );
}
