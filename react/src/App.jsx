import React from 'react';
import { Routes, Route } from 'react-router-dom';
import Navbar from './components/Navbar';
import ProtectedRoute from './components/ProtectedRoute';
import Home from './pages/Home';
import ClothingGenerator from './pages/ClothingGenerator';
import Catalog from './pages/Catalog';
import VirtualFitting from './pages/VirtualFitting';
import Login from './pages/Login';
import SignUp from './pages/SignUp';
import BlogList from './pages/BlogList';
import PostDetail from "./pages/PostDetail"
import Mypage from "./pages/Mypage.jsx";
import MypageEdit from "./pages/MypageEdit.jsx";

import CreatePalette from "./pages/CreatePalette.jsx";
import PaletteDetail from "./pages/PaletteDetail.jsx";
import EditPalette from "./pages/EditPalette.jsx";
import ClothingCollectionDetail from "./pages/ClothingCollectionDetail.jsx";

function App() {
  return (
    <div>
      <Navbar />
      <Routes>
        {/* 공개 라우트 */}
        <Route path="/" element={<Home />} />
        <Route path="/catalog" element={<Catalog />} />
        <Route path="/community" element={<BlogList />} />
        <Route path="/login" element={<Login />} />
        <Route path="/signup" element={<SignUp />} />
        <Route path="/post/:id" element={<PostDetail />} />
        <Route path="/palette/:id" element={<PaletteDetail />} />
        
        {/* 보호된 라우트 - 로그인 필요 */}
        <Route path="/generate" element={
          <ProtectedRoute>
            <ClothingGenerator />
          </ProtectedRoute>
        } />
        <Route path="/coloring" element={
          <ProtectedRoute>
            <VirtualFitting />
          </ProtectedRoute>
        } />
        <Route path="/palette/edit/:id" element={
          <ProtectedRoute>
            <EditPalette />
          </ProtectedRoute>
        }/>
        <Route path="/mypage" element={
          <ProtectedRoute>
            <Mypage />
          </ProtectedRoute>
        }/>
        <Route path="/catalog/create" element={
          <ProtectedRoute>
            <CreatePalette />
          </ProtectedRoute>
        } />
        <Route path="/profile/edit" element={
          <ProtectedRoute>
            <MypageEdit />
          </ProtectedRoute>
        } />
        <Route path="/clothing-collection/:id" element={
          <ProtectedRoute>
            <ClothingCollectionDetail />
          </ProtectedRoute>
        } />
        </Routes>
    </div>
  );
}

export default App;