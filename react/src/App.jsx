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
import PostDetail from "./pages/PostDetail";
import GradioEmbed from "./pages/gradio.jsx";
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
        <Route path="/clothing-test" element={<GradioEmbed />} />
        <Route path="/clothing-generator" element={<ClothingGenerator />} />
        <Route path="/virtual-fitting" element={<VirtualFitting />} />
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
        </Routes>
    </div>
  );
}

export default App;