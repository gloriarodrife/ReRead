import { useState } from 'react';

export default function Register({ onSuccess }) {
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
      const response = await fetch('/api/register.php', {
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
    } catch (err) {
      setError('Network error while contacting /api/register.php.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      style={{
        minHeight: '100vh',
        backgroundColor: 'var(--bg-page)',
        color: 'var(--text-primary)',
        fontFamily: 'var(--font-sans)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '24px 16px',
      }}
    >
      <form
        onSubmit={handleSubmit}
        noValidate
        style={{
          width: '100%',
          maxWidth: '400px',
          backgroundColor: 'var(--bg-surface)',
          border: '1px solid var(--border-color)',
          borderRadius: 'var(--radius-md)',
          boxShadow: 'var(--shadow-md)',
          padding: '32px 28px',
          display: 'flex',
          flexDirection: 'column',
          gap: '16px',
        }}
      >
        <span
          style={{
            alignSelf: 'flex-start',
            backgroundColor: 'var(--accent-olive-light)',
            color: 'var(--accent-olive)',
            fontSize: '0.75rem',
            fontWeight: 600,
            padding: '4px 10px',
            borderRadius: 'var(--radius-pill)',
          }}
        >
          ReRead Marketplace
        </span>

        <h2
          style={{
            fontSize: '1.75rem',
            fontWeight: 700,
            lineHeight: 1.2,
            color: 'var(--text-primary)',
          }}
        >
          Create Account
        </h2>

        <p
          style={{
            marginTop: '-8px',
            fontSize: '0.88rem',
            color: 'var(--text-secondary)',
          }}
        >
          Join the marketplace to buy and sell used textbooks.
        </p>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
          <label
            htmlFor="register-name"
            style={{
              fontSize: '0.86rem',
              fontWeight: 600,
              color: 'var(--text-primary)',
            }}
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
            style={{
              width: '100%',
              padding: '10px 12px',
              backgroundColor: 'var(--bg-input)',
              color: 'var(--text-primary)',
              border: '1px solid var(--border-color)',
              borderRadius: 'var(--radius-sm)',
              fontSize: '0.94rem',
              outline: 'none',
            }}
          />
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
          <label
            htmlFor="register-email"
            style={{
              fontSize: '0.86rem',
              fontWeight: 600,
              color: 'var(--text-primary)',
            }}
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
            style={{
              width: '100%',
              padding: '10px 12px',
              backgroundColor: 'var(--bg-input)',
              color: 'var(--text-primary)',
              border: '1px solid var(--border-color)',
              borderRadius: 'var(--radius-sm)',
              fontSize: '0.94rem',
              outline: 'none',
            }}
          />
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
          <label
            htmlFor="register-password"
            style={{
              fontSize: '0.86rem',
              fontWeight: 600,
              color: 'var(--text-primary)',
            }}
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
            style={{
              width: '100%',
              padding: '10px 12px',
              backgroundColor: 'var(--bg-input)',
              color: 'var(--text-primary)',
              border: '1px solid var(--border-color)',
              borderRadius: 'var(--radius-sm)',
              fontSize: '0.94rem',
              outline: 'none',
            }}
          />
        </div>

        {error && (
          <p
            role="alert"
            style={{
              padding: '10px 12px',
              borderRadius: 'var(--radius-sm)',
              backgroundColor: '#fdf1f0',
              border: '1px solid #ecc7c3',
              color: '#9e2a22',
              fontSize: '0.85rem',
            }}
          >
            {error}
          </p>
        )}

        {message && (
          <p
            role="status"
            style={{
              padding: '10px 12px',
              borderRadius: 'var(--radius-sm)',
              backgroundColor: 'var(--accent-olive-light)',
              border: '1px solid var(--border-color)',
              color: 'var(--accent-olive)',
              fontSize: '0.85rem',
              fontWeight: 500,
            }}
          >
            {message}
          </p>
        )}

        <button
          type="submit"
          disabled={loading}
          style={{
            marginTop: '4px',
            width: '100%',
            padding: '11px 16px',
            borderRadius: 'var(--radius-sm)',
            backgroundColor: loading ? 'var(--accent-olive-hover)' : 'var(--accent-olive)',
            color: '#ffffff',
            fontSize: '0.95rem',
            fontWeight: 600,
            opacity: loading ? 0.75 : 1,
          }}
        >
          {loading ? 'Creating account...' : 'Register'}
        </button>
      </form>
    </div>
  );
}