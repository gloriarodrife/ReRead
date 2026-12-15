import { Link, NavLink, useNavigate } from 'react-router-dom';
import '../styles/Navbar.css';

export default function Navbar({ currentUser, onLogout }) {
  const navigate = useNavigate();
  const userInitial = currentUser?.name?.charAt(0) || currentUser?.email?.charAt(0) || 'U';
  const avatarUrl = currentUser?.avatar_url || currentUser?.avatar || '';

  const handleSignOut = async () => {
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

        {currentUser && (
          <div className="navbar-actions">
            <Link
              to="/profile"
              className="navbar-user-badge"
              title="Go to profile"
              aria-label="Go to profile"
            >
              {avatarUrl ? (
                <img src={avatarUrl} alt={currentUser.name || 'Profile'} className="navbar-avatar-img" />
              ) : (
                <span className="navbar-avatar">{userInitial}</span>
              )}
            </Link>
          </div>
        )}
      </div>

      <div className="navbar-subnav-wrap">
        <nav className="container navbar-subnav" aria-label="Main navigation">
          <div className="navbar-links">
            <NavLink to="/" end className="navbar-link">
              Home
            </NavLink>
          </div>

          <div className="navbar-auth-links">
            {currentUser ? (
              <button
                type="button"
                className="navbar-auth-link navbar-signout-btn"
                onClick={handleSignOut}
              >
                Sign Out
              </button>
            ) : (
              <>
                <NavLink to="/login" className="navbar-auth-link">
                  Login
                </NavLink>
                <span className="navbar-auth-divider">|</span>
                <NavLink to="/register" className="navbar-auth-link">
                  Register
                </NavLink>
              </>
            )}
          </div>
        </nav>
      </div>
    </header>
  );
}
