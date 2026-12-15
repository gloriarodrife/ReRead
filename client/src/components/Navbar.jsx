import { useEffect, useRef, useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import '../styles/Navbar.css';

export default function Navbar({ currentUser, onLogout }) {
  const navigate = useNavigate();
  const [menuOpen, setMenuOpen] = useState(false);
  const menuRef = useRef(null);

  const userInitial = currentUser?.name?.charAt(0) || currentUser?.email?.charAt(0) || 'U';
  const avatarUrl = currentUser?.avatar_url || currentUser?.avatar || '';

  useEffect(() => {
    if (!menuOpen) return;

    const handleClickOutside = (event) => {
      if (menuRef.current && !menuRef.current.contains(event.target)) {
        setMenuOpen(false);
      }
    };

    const handleEscape = (event) => {
      if (event.key === 'Escape') {
        setMenuOpen(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('keydown', handleEscape);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleEscape);
    };
  }, [menuOpen]);

  const handleSignOut = async () => {
    setMenuOpen(false);
    if (typeof onLogout === 'function') {
      await onLogout();
    }
    navigate('/');
  };

  return (
    <header className="navbar-header">
      <div className="container navbar-top">
        <Link to="/" className="navbar-brand">
          <span className="reread-olive">Re</span>
          <span className="reread-accent">Read</span>
        </Link>

        <div className="navbar-actions">
          {currentUser ? (
            <div className="navbar-menu-wrap" ref={menuRef}>
              <button
                type="button"
                className="navbar-user-badge"
                onClick={() => setMenuOpen((prev) => !prev)}
                aria-haspopup="menu"
                aria-expanded={menuOpen}
                aria-label="Account menu"
                title="Account menu"
              >
                {avatarUrl ? (
                  <img src={avatarUrl} alt={currentUser.name || 'Profile'} className="navbar-avatar-img" />
                ) : (
                  <span className="navbar-avatar">{userInitial}</span>
                )}
              </button>

              {menuOpen && (
                <div className="navbar-dropdown" role="menu">
                  <Link
                    to="/profile"
                    className="navbar-dropdown-item"
                    role="menuitem"
                    onClick={() => setMenuOpen(false)}
                  >
                    My Profile
                  </Link>
                  <button
                    type="button"
                    className="navbar-dropdown-item navbar-dropdown-signout"
                    role="menuitem"
                    onClick={handleSignOut}
                  >
                    Sign Out
                  </button>
                </div>
              )}
            </div>
          ) : (
            <div className="navbar-auth-links">
              <NavLink to="/login" className="navbar-auth-link">
                Login
              </NavLink>
              <span className="navbar-auth-divider">|</span>
              <NavLink to="/register" className="navbar-auth-link">
                Register
              </NavLink>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
