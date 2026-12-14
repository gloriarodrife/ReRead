import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import '../styles/Register.css';

export default function Register({ onSuccess }) {
  const navigate = useNavigate();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setMessage('');
    setLoading(true);

    try {
      const response = await fetch(`${import.meta.env.BASE_URL}api/register.php`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        credentials: 'include',
        body: JSON.stringify({ name, email, password }),
      });

      const data = await response.json();

      if (!response.ok) {
        setError(data.error || 'Registration failed.');
        return;
      }

      setMessage(`Account created for ${data.user.email}. You can now sign in.`);
      setName('');
      setEmail('');
      setPassword('');

      if (onSuccess) {
        onSuccess(data.user);
      }

      navigate('/');
    } catch (err) {
      setError('Network error while contacting /api/register.php.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="register-page">
      <form
        onSubmit={handleSubmit}
        noValidate
        className="register-card"
      >
        <h2 className="register-title">
          Create Account
        </h2>

        <p className="register-subtitle">
          Join the marketplace to buy and sell used textbooks.
        </p>

        <div className="register-field">
          <label
            htmlFor="register-name"
            className="register-label"
          >
            Name
          </label>
          <input
            id="register-name"
            type="text"
            placeholder="Your full name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            autoComplete="name"
            required
            className="register-input"
          />
        </div>

        <div className="register-field">
          <label
            htmlFor="register-email"
            className="register-label"
          >
            Email
          </label>
          <input
            id="register-email"
            type="email"
            placeholder="you@example.com"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            autoComplete="email"
            required
            className="register-input"
          />
        </div>

        <div className="register-field">
          <label
            htmlFor="register-password"
            className="register-label"
          >
            Password (minimum 8 characters)
          </label>
          <input
            id="register-password"
            type="password"
            minLength={8}
            placeholder="At least 8 characters"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            autoComplete="new-password"
            required
            className="register-input"
          />
        </div>

        {error && (
          <p role="alert" className="register-error">
            {error}
          </p>
        )}

        {message && (
          <p role="status" className="register-message">
            {message}
          </p>
        )}

        <button
          type="submit"
          disabled={loading}
          className="register-submit"
        >
          {loading ? 'Creating account...' : 'Register'}
        </button>

        <p className="register-footer">
          Already have an account?{' '}
          <Link to="/login" className="register-footer-link">
            Sign In
          </Link>
        </p>
      </form>
    </div>
  );
}