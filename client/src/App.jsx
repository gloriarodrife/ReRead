import { useState } from 'react';
import { BrowserRouter, Routes, Route, Link } from 'react-router-dom';
import Home from './pages/Home.jsx';
import Login from './pages/Login.jsx';
import Register from './pages/Register.jsx';

export default function App() {
  const [currentUser, setCurrentUser] = useState(null);

  return (
    <BrowserRouter>
      <div style={{ maxWidth: 640, margin: '2rem auto', fontFamily: 'sans-serif' }}>
        <nav style={{ display: 'flex', gap: '1rem', marginBottom: '1rem' }}>
          <Link to="/">Home</Link>
          <Link to="/login">Login</Link>
          <Link to="/register">Register</Link>
        </nav>

        {currentUser && (
          <div style={{ padding: '0.75rem', border: '1px solid #ccc', marginBottom: '1rem' }}>
            Signed in as <strong>{currentUser.name}</strong> ({currentUser.email})
          </div>
        )}

        <Routes>
          <Route path="/" element={<Home currentUser={currentUser} />} />
          <Route
            path="/login"
            element={<Login onSuccess={(user) => setCurrentUser(user)} />}
          />
          <Route path="/register" element={<Register />} />
        </Routes>
      </div>
    </BrowserRouter>
  );
}