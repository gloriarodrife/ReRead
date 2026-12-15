import { useState } from 'react';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import Navbar from './components/Navbar.jsx';
import Home from './pages/Home.jsx';
import BookDetail from './pages/BookDetail.jsx';
import Login from './pages/Login.jsx';
import Register from './pages/Register.jsx';
import Profile from './pages/Profile.jsx';
import SellBook from './components/profile/SellBook.jsx';
import SellerProfile from './pages/SellerProfile.jsx';
import { logoutUser } from './services/api.js';


export default function App() {
  const [currentUser, setCurrentUser] = useState(null);

  const handleLogout = async () => {
    try {
      await logoutUser();
    } catch {
      // Clear local auth state even if the server session has already expired.
    } finally {
      setCurrentUser(null);
    }
  };

  return (
    <BrowserRouter basename={import.meta.env.BASE_URL}>
      <div>
        <Navbar currentUser={currentUser} onLogout={handleLogout} />

        <Routes>
          <Route path="/" element={<Home currentUser={currentUser} />} />
          <Route path="/books/:id" element={<BookDetail currentUser={currentUser} />} />
          <Route path="/login" element={<Login onSuccess={(user) => setCurrentUser(user)} />} />
          <Route path="/register" element={<Register />} />
          <Route
            path="/profile"
            element={
              <Profile
                currentUser={currentUser}
                onSuccess={(updatedUser) =>
                  setCurrentUser((prev) => ({ ...(prev || {}), ...updatedUser }))
                }
              />
            }
          />
          <Route path="/sell" element={<SellBook />} />
          <Route path="/users/:id" element={<SellerProfile />} />
        </Routes>
      </div>
    </BrowserRouter>
  );
}
