import { Link, NavLink } from 'react-router-dom';
import '../styles/Navbar.css';

export default function Navbar({ currentUser }) {
  const userInitial = currentUser?.name?.charAt(0) || currentUser?.email?.charAt(0) || 'U';

  return (
    <header className="navbar-header">
      <div className="container navbar-top">
        <Link to="/" className="navbar-brand">
          <span className="reread-olive">Re</span>
          <span className="reread-accent">Read</span>
        </Link>

        {currentUser && (
          <div className="navbar-actions">
            <Link to="/profile" className="navbar-user-badge" title={currentUser.email}>
              <span className="navbar-avatar">{userInitial}</span>
              <span>{currentUser.name}</span>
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
              <span>Signed in as {currentUser.name}</span>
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
