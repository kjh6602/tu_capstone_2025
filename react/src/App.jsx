import React from 'react';
import { Routes, Route } from 'react-router-dom';
import Navbar from './components/Navbar';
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

function App() {
  return (
    <div>
      <Navbar />
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/coloring" element={<VirtualFitting />} />
        <Route path="/catalog" element={<Catalog />} />
        <Route path="/community" element={<BlogList />} />
        <Route path="/login" element={<Login />} />
        <Route path="/signup" element={<SignUp />} />
        <Route path="/post/:id" element={<PostDetail />} />
        <Route path="/palette/:id" element={<PaletteDetail />} />
        <Route path="/palette/edit/:id" element={<EditPalette />}/>
        <Route path="/mypage/" element={<Mypage />}/>
        <Route path="/catalog/create" element={<CreatePalette />} />/
        <Route path="/profile/edit" element={<MypageEdit />} />/
        <Route path="/generate" element={<ClothingGenerator />} />
        </Routes>
    </div>
  );
}

export default App;