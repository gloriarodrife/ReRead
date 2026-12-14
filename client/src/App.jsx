import { useState } from 'react';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import Navbar from './components/Navbar.jsx';
import Home from './pages/Home.jsx';
import BookDetail from './pages/BookDetail.jsx';
import Login from './pages/Login.jsx';
import Register from './pages/Register.jsx';
import Profile from './pages/Profile.jsx';
import SellBook from './components/profile/SellBook.jsx';


export default function App() {
  const [currentUser, setCurrentUser] = useState(null);

  return (
    <BrowserRouter>
      <div>
        <Navbar currentUser={currentUser} />

        <Routes>
          <Route path="/" element={<Home currentUser={currentUser} />} />
          <Route path="/books/:id" element={<BookDetail currentUser={currentUser} />} />
          <Route path="/login" element={<Login onSuccess={(user) => setCurrentUser(user)} />} />
          <Route path="/register" element={<Register />} />
          <Route path="/profile" element={<Profile currentUser={currentUser} />} />
          <Route path="/sell" element={<SellBook />} />
        </Routes>
      </div>
    </BrowserRouter>
  );
}
