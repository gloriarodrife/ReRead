import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import '../styles/Login.css';

export default function Login({ onSuccess }) {
  const navigate = useNavigate();
  const location = useLocation();
  const redirectTo = location.state?.from || '/profile';
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const response = await fetch(`${import.meta.env.BASE_URL}api/login.php`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        credentials: 'include',
        body: JSON.stringify({ email, password }),
      });

      const data = await response.json();

      if (!response.ok || data.ok === false) {
        setError(data.error || 'Login failed.');
        return;
      }

      if (onSuccess) {
        onSuccess(data.user);
      }

      navigate(redirectTo, { replace: true });
    } catch (err) {
      setError('Network error while contacting /api/login.php.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="login-page">
      <form
        onSubmit={handleSubmit}
        noValidate
        className="login-card"
      >
        <h2 className="login-title">
          Sign In
        </h2>

        <p className="login-subtitle">
          Sign in to browse, list, and trade used textbooks.
        </p>

        <div className="login-fields">
          <div className="login-field">
            <label
              htmlFor="login-email"
              className="login-label"
            >
              Email
            </label>
            <input
              id="login-email"
              type="email"
              placeholder="you@example.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              autoComplete="email"
              required
              className="login-input"
            />
          </div>

          <div className="login-field">
            <label
              htmlFor="login-password"
              className="login-label"
            >
              Password
            </label>
            <input
              id="login-password"
              type="password"
              placeholder="Enter your password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              autoComplete="current-password"
              required
              className="login-input"
            />
          </div>

          {error && (
            <p role="alert" className="login-error">
              {error}
            </p>
          )}

          <button
            type="submit"
            disabled={loading}
            className="login-submit"
          >
            {loading ? 'Signing in...' : 'Sign In'}
          </button>
        </div>

        <p className="login-footer">
          Don&apos;t have an account?{' '}
          <Link to="/register" className="login-footer-link">
            Register
          </Link>
        </p>
      </form>
    </div>
  );
}